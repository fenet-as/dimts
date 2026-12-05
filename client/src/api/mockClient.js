import {
  AREAS,
  DEMO_STAFF_USERS,
  INCIDENT_CATEGORIES,
  INITIAL_AUDIT_LOGS,
  INITIAL_COORDINATOR_QUEUE,
  INITIAL_ORGANIZATIONS,
  INITIAL_REFERRALS,
  INITIAL_REPORTS,
  SERVICES,
} from '../data/mockData';

const CASE_CODE_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function generateCaseCode() {
  const pick = () => CASE_CODE_CHARS[Math.floor(Math.random() * CASE_CODE_CHARS.length)];
  const block = (n) => Array.from({ length: n }, pick).join('');
  return `${block(4)}-${block(4)}-${block(2)}`;
}

const store = {
  organizations: structuredClone(INITIAL_ORGANIZATIONS),
  categories: structuredClone(INCIDENT_CATEGORIES),
  areas: structuredClone(AREAS),
  reports: structuredClone(INITIAL_REPORTS),
  referrals: structuredClone(INITIAL_REFERRALS),
  coordinatorQueue: structuredClone(INITIAL_COORDINATOR_QUEUE),
  auditLogs: structuredClone(INITIAL_AUDIT_LOGS),
  failedLoginAttempts: {},
  activeSurvivorReportId: null,
  activeStaffUser: null,
};

function addAudit(actorRole, actorLabel, action, targetType, targetId) {
  store.auditLogs.unshift({
    id: Date.now() + Math.floor(Math.random() * 1000),
    actorRole,
    actorLabel,
    action,
    targetType,
    targetId,
    createdAt: new Date().toISOString(),
  });
}

function matchOrganizations(areaId, services) {
  const numericAreaId = Number(areaId);
  const areaObj = store.areas.find((a) => a.id === numericAreaId);
  const parentId = areaObj?.parent_id;

  const matches = [];
  let hasMissingService = false;

  for (const service of services) {
    if (service === 'unsure') {
      hasMissingService = true;
      continue;
    }
    const candidates = store.organizations.filter(
      (org) =>
        org.verified &&
        org.active &&
        org.services.includes(service) &&
        org.areaIds.some((id) => id === numericAreaId || (parentId && id === parentId))
    );
    if (candidates.length === 0) {
      hasMissingService = true;
    }
    matches.push({ service, organizations: candidates });
  }

  return { matches, needsCoordinator: hasMissingService || services.includes('unsure') };
}

function delay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const mockClient = {
  async getMeta() {
    await delay(60);
    return { services: SERVICES, areas: store.areas, categories: store.categories };
  },
  async createReport({ categoryId = null, description = '', images = [], areaId, services, language = 'am', pin }) {
    await delay(140);
    const id = `rep-${Date.now()}`;
    const caseCode = generateCaseCode();
    const { matches, needsCoordinator } = matchOrganizations(areaId, services);
    const report = {
      id,
      caseCode,
      pin,
      categoryId,
      description,
      images,
      areaId: Number(areaId),
      services,
      language,
      status: needsCoordinator ? 'in_coordinator_queue' : 'open',
      createdAt: new Date().toISOString(),
    };
    store.reports.push(report);
    store.activeSurvivorReportId = id;
    if (needsCoordinator) {
      const area = store.areas.find((a) => a.id === Number(areaId));
      const reason = services.includes('unsure')
        ? 'Survivor selected I am not sure'
        : `No automatic match for one or more services in ${area?.name || 'selected area'}`;
      store.coordinatorQueue.unshift({
        id: `cq-${Date.now()}`,
        reportId: id,
        reason,
        assignedTo: null,
        state: 'open',
        createdAt: new Date().toISOString(),
      });
    }
    return { caseCode, token: `mock-survivor-token-${id}`, needsCoordinator, matches };
  },
  async requestCoordinatorHelp(reportId) {
    await delay(100);
    const targetId = reportId || store.activeSurvivorReportId;
    const report = store.reports.find((r) => r.id === targetId);
    if (!report) throw { code: 'NOT_FOUND', message: 'Case not found' };
    report.status = 'in_coordinator_queue';
    if (!store.coordinatorQueue.some((q) => q.reportId === report.id)) {
      store.coordinatorQueue.unshift({
        id: `cq-${Date.now()}`,
        reportId: report.id,
        reason: 'Survivor requested coordinator assistance',
        assignedTo: null,
        state: 'open',
        createdAt: new Date().toISOString(),
      });
    }
    return { queued: true };
  },
  async survivorLogin({ caseCode, pin }) {
    await delay(140);
    const normalized = String(caseCode || '').trim().toUpperCase();
    const lockInfo = store.failedLoginAttempts[normalized] || { count: 0, lockedUntil: 0 };
    if (lockInfo.lockedUntil && Date.now() < lockInfo.lockedUntil) {
      throw { code: 'LOCKED', message: 'Too many tries' };
    }
    const report = store.reports.find((r) => r.caseCode.toUpperCase() === normalized && r.pin === String(pin || '').trim());
    if (!report) {
      const nextCount = lockInfo.count + 1;
      store.failedLoginAttempts[normalized] = {
        count: nextCount,
        lockedUntil: nextCount >= 5 ? Date.now() + 15 * 60 * 1000 : 0,
      };
      if (nextCount >= 5) throw { code: 'LOCKED', message: 'Too many tries' };
      throw { code: 'INVALID_CREDENTIALS', message: 'Invalid case code or PIN' };
    }
    delete store.failedLoginAttempts[normalized];
    store.activeSurvivorReportId = report.id;
    return { token: `mock-survivor-token-${report.id}` };
  },
  async getMyReport() {
    await delay(80);
    const report = store.reports.find((r) => r.id === store.activeSurvivorReportId);
    if (!report) throw { code: 'UNAUTHORIZED', message: 'Session expired' };
    const referrals = store.referrals
      .filter((ref) => ref.reportId === report.id)
      .map((ref) => {
        const org = store.organizations.find((o) => o.id === ref.organizationId);
        return {
          id: ref.id,
          organizationId: ref.organizationId,
          organizationName: org?.name || 'Organization',
          organizationNameAm: org?.name_am || org?.name,
          organizationPhone: org?.contact_phone,
          service: ref.service,
          status: ref.status,
          updatedAt: ref.updatedAt,
          createdByCoordinator: Boolean(ref.createdByCoordinator),
          hasActiveConsent: Boolean(ref.consent && !ref.consent.withdrawnAt),
          hasSharedContact: Boolean(ref.consent && !ref.consent.withdrawnAt && ref.consent.shareContact && ref.consent.contactValue),
          sharedContactMethod: ref.consent?.shareContact ? ref.consent.contactMethod : null,
        };
      });
    const area = store.areas.find((a) => a.id === report.areaId);
    return {
      id: report.id,
      caseCode: report.caseCode,
      status: report.status,
      areaName: area?.name,
      areaNameAm: area?.name_am,
      services: report.services,
      hasDescription: Boolean(report.description),
      imageCount: (report.images || []).length,
      hasCategory: Boolean(report.categoryId),
      inCoordinatorQueue: store.coordinatorQueue.some((q) => q.reportId === report.id && q.state === 'open'),
      referrals,
    };
  },
  async createReferrals(selections) {
    await delay(140);
    const report = store.reports.find((r) => r.id === store.activeSurvivorReportId);
    if (!report) throw { code: 'UNAUTHORIZED', message: 'Session expired' };
    let createdCount = 0;
    for (const sel of selections) {
      if (store.referrals.some((r) => r.reportId === report.id && r.organizationId === sel.organizationId && r.service === sel.service)) {
        continue;
      }
      const now = new Date().toISOString();
      store.referrals.push({
        id: `ref-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        reportId: report.id,
        organizationId: sel.organizationId,
        service: sel.service,
        status: 'sent',
        createdByCoordinator: null,
        createdAt: now,
        updatedAt: now,
        consent: {
          shareCategory: Boolean(sel.consent.category),
          shareDescription: Boolean(sel.consent.description),
          shareImages: Boolean(sel.consent.images),
          shareArea: Boolean(sel.consent.area),
          shareContact: Boolean(sel.consent.contact),
          contactMethod: sel.consent.contact ? sel.consent.contactMethod || 'phone' : null,
          contactValue: sel.consent.contact ? sel.consent.contactValue || '' : null,
          grantedAt: now,
          withdrawnAt: null,
        },
        events: [{ id: Date.now(), actorType: 'survivor', fromStatus: 'pending_consent', toStatus: 'sent', note: 'Consent granted by survivor', createdAt: now }],
      });
      createdCount += 1;
    }
    if (createdCount > 0 && report.status === 'open') report.status = 'matched';
    return { createdCount };
  },
  async grantProposalConsent(referralId, consentData) {
    await delay(120);
    const ref = store.referrals.find((r) => r.id === referralId && r.reportId === store.activeSurvivorReportId);
    if (!ref) throw { code: 'NOT_FOUND', message: 'Referral not found' };
    const now = new Date().toISOString();
    ref.consent = {
      shareCategory: Boolean(consentData.category),
      shareDescription: Boolean(consentData.description),
      shareImages: Boolean(consentData.images),
      shareArea: Boolean(consentData.area),
      shareContact: Boolean(consentData.contact),
      contactMethod: consentData.contact ? consentData.contactMethod || 'phone' : null,
      contactValue: consentData.contact ? consentData.contactValue || '' : null,
      grantedAt: now,
      withdrawnAt: null,
    };
    ref.status = 'sent';
    ref.updatedAt = now;
    ref.events.push({ id: Date.now(), actorType: 'survivor', fromStatus: 'pending_consent', toStatus: 'sent', note: 'Survivor consented to coordinator proposal', createdAt: now });
    return { status: ref.status };
  },
  async shareReferralContact(referralId, { contactMethod, contactValue }) {
    await delay(120);
    const ref = store.referrals.find((r) => r.id === referralId && r.reportId === store.activeSurvivorReportId && r.consent && !r.consent.withdrawnAt);
    if (!ref) throw { code: 'NOT_FOUND', message: 'Referral not found' };
    const now = new Date().toISOString();
    ref.consent.shareContact = true;
    ref.consent.contactMethod = contactMethod || 'phone';
    ref.consent.contactValue = String(contactValue || '').trim();
    ref.updatedAt = now;
    return { shared: true };
  },
  async withdrawConsent(referralId) {
    await delay(120);
    const ref = store.referrals.find((r) => r.id === referralId && r.reportId === store.activeSurvivorReportId);
    if (!ref) throw { code: 'NOT_FOUND', message: 'Referral not found' };
    if (ref.consent) ref.consent.withdrawnAt = new Date().toISOString();
    ref.status = 'withdrawn';
    ref.updatedAt = new Date().toISOString();
    return { status: 'withdrawn' };
  },
  async deleteMyReport() {
    await delay(120);
    const targetId = store.activeSurvivorReportId;
    store.referrals = store.referrals.filter((r) => r.reportId !== targetId);
    store.coordinatorQueue = store.coordinatorQueue.filter((q) => q.reportId !== targetId);
    store.reports = store.reports.filter((r) => r.id !== targetId);
    store.activeSurvivorReportId = null;
    return { deleted: true };
  },
  clearSurvivorSession() {
    store.activeSurvivorReportId = null;
  },
  async registerOrganization(payload) {
    await delay(150);
    const newOrg = {
      id: `org-${Date.now()}`,
      name: payload.name,
      name_am: payload.name,
      description: payload.description || '',
      description_am: payload.description || '',
      contact_phone: payload.contactPhone,
      contact_email: payload.contactEmail,
      address_hint: payload.addressHint || '',
      hours: 'Mon–Fri, 09:00–17:00',
      verified: false,
      active: true,
      services: payload.services,
      areaIds: payload.areaIds,
    };
    store.organizations.push(newOrg);
    return { status: 'pending', id: newOrg.id };
  },
  async staffLogin({ email, password }) {
    await delay(120);
    const user = DEMO_STAFF_USERS.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password);
    if (!user) throw { code: 'UNAUTHORIZED', message: 'Invalid email or password' };
    store.activeStaffUser = user;
    return { role: user.role, name: user.name, organizationId: user.organizationId, email: user.email };
  },
  staffLogout() {
    store.activeStaffUser = null;
  },
  async getOrgReferrals() {
    const staff = store.activeStaffUser;
    if (!staff || staff.role !== 'org_staff') throw { code: 'FORBIDDEN', message: 'Unauthorized' };
    return store.referrals
      .filter((r) => r.organizationId === staff.organizationId && r.consent && !r.consent.withdrawnAt)
      .map((r) => {
        const rep = store.reports.find((x) => x.id === r.reportId);
        const area = r.consent.shareArea && rep ? store.areas.find((a) => a.id === rep.areaId) : null;
        return { id: r.id, service: r.service, status: r.status, createdAt: r.createdAt, updatedAt: r.updatedAt, area: area ? { id: area.id, name: area.name, name_am: area.name_am } : null };
      });
  },
  async getOrgReferralDetail(referralId) {
    const staff = store.activeStaffUser;
    if (!staff || staff.role !== 'org_staff') throw { code: 'FORBIDDEN', message: 'Unauthorized' };
    const r = store.referrals.find((ref) => ref.id === referralId && ref.organizationId === staff.organizationId && ref.consent && !ref.consent.withdrawnAt);
    if (!r) throw { code: 'NOT_FOUND', message: 'Referral not found' };
    addAudit('org_staff', staff.email, 'REFERRAL_DETAIL_READ', 'referral', r.id);
    const rep = store.reports.find((x) => x.id === r.reportId);
    const category = r.consent.shareCategory && rep ? store.categories.find((c) => c.id === rep.categoryId) : null;
    const area = r.consent.shareArea && rep ? store.areas.find((a) => a.id === rep.areaId) : null;
    return {
      id: r.id,
      service: r.service,
      status: r.status,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      category: category ? { label_en: category.label_en, label_am: category.label_am } : null,
      description: r.consent.shareDescription && rep ? rep.description || null : null,
      images: r.consent.shareImages && rep ? rep.images || [] : null,
      area: area ? { name: area.name, name_am: area.name_am } : null,
      contactMethod: r.consent.shareContact ? r.consent.contactMethod : null,
      contactValue: r.consent.shareContact ? r.consent.contactValue : null,
      events: r.events,
    };
  },
  async actOnOrgReferral(referralId, { action, note = '' }) {
    const staff = store.activeStaffUser;
    const r = store.referrals.find((ref) => ref.id === referralId && ref.organizationId === staff?.organizationId && ref.consent && !ref.consent.withdrawnAt);
    if (!r) throw { code: 'NOT_FOUND', message: 'Referral not found' };
    const map = { accept: 'accepted', reject: 'rejected', clarify: 'clarification_requested' };
    const prev = r.status;
    r.status = map[action];
    r.updatedAt = new Date().toISOString();
    r.events.push({ id: Date.now(), actorType: 'org_staff', fromStatus: prev, toStatus: r.status, note, createdAt: r.updatedAt });
    return { status: r.status };
  },
  async updateOrgReferralStatus(referralId, { status, note = '' }) {
    const staff = store.activeStaffUser;
    const r = store.referrals.find((ref) => ref.id === referralId && ref.organizationId === staff?.organizationId && ref.consent && !ref.consent.withdrawnAt);
    if (!r) throw { code: 'NOT_FOUND', message: 'Referral not found' };
    const prev = r.status;
    r.status = status;
    r.updatedAt = new Date().toISOString();
    r.events.push({ id: Date.now(), actorType: 'org_staff', fromStatus: prev, toStatus: status, note, createdAt: r.updatedAt });
    return { status: r.status };
  },
  async getOrgProfile() {
    const staff = store.activeStaffUser;
    return store.organizations.find((o) => o.id === staff?.organizationId);
  },
  async updateOrgProfile(updates) {
    const staff = store.activeStaffUser;
    const org = store.organizations.find((o) => o.id === staff?.organizationId);
    Object.assign(org, updates);
    return org;
  },
  async getCoordinatorQueue() {
    const staff = store.activeStaffUser;
    addAudit('coordinator', staff?.email, 'QUEUE_LIST_READ', 'coordinator_queue', 'all');
    return store.coordinatorQueue.map((item) => {
      const rep = store.reports.find((r) => r.id === item.reportId);
      const area = rep ? store.areas.find((a) => a.id === rep.areaId) : null;
      return { id: item.id, reason: item.reason, state: item.state, createdAt: item.createdAt, area: area ? { id: area.id, name: area.name, name_am: area.name_am } : null, services: rep?.services || [] };
    });
  },
  async getCoordinatorCandidates(queueId, serviceFilter) {
    const staff = store.activeStaffUser;
    addAudit('coordinator', staff?.email, 'QUEUE_ITEM_VIEWED', 'coordinator_queue', queueId);
    return store.organizations
      .filter((o) => o.verified && o.active && (!serviceFilter || o.services.includes(serviceFilter)))
      .map((o) => ({ ...o, areaNames: o.areaIds.map((aid) => store.areas.find((a) => a.id === aid)?.name).filter(Boolean) }));
  },
  async proposeCoordinatorReferral(queueId, { organizationId, service }) {
    const staff = store.activeStaffUser;
    const item = store.coordinatorQueue.find((q) => q.id === queueId);
    const now = new Date().toISOString();
    const referral = {
      id: `ref-${Date.now()}`,
      reportId: item.reportId,
      organizationId,
      service,
      status: 'pending_consent',
      createdByCoordinator: staff.id,
      createdAt: now,
      updatedAt: now,
      consent: null,
      events: [{ id: Date.now(), actorType: 'coordinator', fromStatus: null, toStatus: 'pending_consent', note: 'Proposed by coordinator', createdAt: now }],
    };
    store.referrals.push(referral);
    return referral;
  },
  async getCoordinatorFollowups() {
    return store.referrals.filter((r) => r.createdByCoordinator).map((r) => ({ id: r.id, organizationName: store.organizations.find((o) => o.id === r.organizationId)?.name, service: r.service, status: r.status, createdAt: r.createdAt }));
  },
  async getAdminOrganizations() {
    return store.organizations;
  },
  async verifyOrganization(orgId, approved) {
    const org = store.organizations.find((o) => o.id === orgId);
    org.verified = Boolean(approved);
    org.active = Boolean(approved);
    return org;
  },
  async getAdminAuditLogs() {
    return store.auditLogs;
  },
};
