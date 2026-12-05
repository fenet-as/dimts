const API_BASE = import.meta.env.VITE_API_BASE || '/api';

// Survivor token is held in memory only (never localStorage/sessionStorage per NFR-SEC-04)
let survivorToken = null;

async function request(path, { method = 'GET', body, auth = 'none' } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth === 'survivor' && survivorToken) {
    headers.Authorization = `Bearer ${survivorToken}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw { code: 'OFFLINE', message: 'Network error' };
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw data.error || { code: 'REQUEST_FAILED', message: 'Request failed' };
  }
  return data;
}

export function getErrorMessage(err, t) {
  if (err?.code === 'OFFLINE' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return t('error.offline');
  }
  return err?.message || t('error.generic');
}

const httpClient = {
  getMeta() {
    return request('/meta');
  },

  async createReport(payload) {
    const res = await request('/reports', { method: 'POST', body: payload });
    survivorToken = res.token;
    return res;
  },

  requestCoordinatorHelp() {
    return request('/reports/me/coordinator-help', { method: 'POST', auth: 'survivor' });
  },

  async survivorLogin({ caseCode, pin }) {
    const res = await request('/reports/login', {
      method: 'POST',
      body: { caseCode, pin },
    });
    survivorToken = res.token;
    return res;
  },

  getMyReport() {
    return request('/reports/me', { auth: 'survivor' });
  },

  createReferrals(selections) {
    return request('/reports/me/referrals', {
      method: 'POST',
      body: { selections },
      auth: 'survivor',
    });
  },

  grantProposalConsent(referralId, consentData) {
    return request(`/reports/me/referrals/${encodeURIComponent(referralId)}/consent`, {
      method: 'POST',
      body: consentData,
      auth: 'survivor',
    });
  },

  shareReferralContact(referralId, { contactMethod, contactValue }) {
    return request(`/reports/me/referrals/${encodeURIComponent(referralId)}/contact`, {
      method: 'PATCH',
      body: { contactMethod, contactValue },
      auth: 'survivor',
    });
  },

  withdrawConsent(referralId) {
    return request(`/reports/me/referrals/${encodeURIComponent(referralId)}/consent`, {
      method: 'DELETE',
      auth: 'survivor',
    });
  },

  async deleteMyReport() {
    const res = await request('/reports/me', { method: 'DELETE', auth: 'survivor' });
    survivorToken = null;
    return res;
  },

  clearSurvivorSession() {
    survivorToken = null;
  },

  registerOrganization(payload) {
    return request('/organizations/register', { method: 'POST', body: payload });
  },

  staffLogin({ email, password }) {
    return request('/staff/login', { method: 'POST', body: { email, password } });
  },

  staffLogout() {
    return request('/staff/logout', { method: 'POST' }).catch(() => {});
  },

  getOrgReferrals() {
    return request('/org/referrals');
  },

  getOrgReferralDetail(id) {
    return request(`/org/referrals/${encodeURIComponent(id)}`);
  },

  actOnOrgReferral(id, { action, note }) {
    return request(`/org/referrals/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { action, note },
    });
  },

  updateOrgReferralStatus(id, { status, note }) {
    return request(`/org/referrals/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status, note },
    });
  },

  getOrgProfile() {
    return request('/org/profile');
  },

  updateOrgProfile(updates) {
    return request('/org/profile', { method: 'PUT', body: updates });
  },

  getCoordinatorQueue() {
    return request('/coordinator/queue');
  },

  getCoordinatorCandidates(queueId, serviceFilter) {
    const qs = serviceFilter ? `?service=${encodeURIComponent(serviceFilter)}` : '';
    return request(`/coordinator/queue/${encodeURIComponent(queueId)}/candidates${qs}`);
  },

  proposeCoordinatorReferral(queueId, { organizationId, service }) {
    return request(`/coordinator/queue/${encodeURIComponent(queueId)}/referrals`, {
      method: 'POST',
      body: { organizationId, service },
    });
  },

  getCoordinatorFollowups() {
    return request('/coordinator/followups');
  },

  getAdminOrganizations() {
    return request('/admin/organizations');
  },

  verifyOrganization(orgId, approved) {
    return request(`/admin/organizations/${encodeURIComponent(orgId)}/verify`, {
      method: 'PATCH',
      body: { approved },
    });
  },

  getAdminAuditLogs() {
    return request('/admin/audit-logs');
  },

  askAiSupport({ message, history, language }) {
    return request('/ai/chat', {
      method: 'POST',
      body: { message, history, language },
    });
  },
};

export const apiClient = httpClient;
