import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Clock, Eye, EyeOff, MapPin, Phone, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { ServiceIcon } from '../../components/ServiceIcon';
import { ToggleRow } from '../../components/ToggleRow';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ErrorBanner, InfoBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

function maskCaseCode(code) {
  if (!code) return '';
  return code.slice(0, 4) + '-••••-••';
}

export function CaseStatusPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { resetSurvivorState, demoMode } = useAppState();
  const isAm = i18n.language === 'am';

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [showCaseDetails, setShowCaseDetails] = useState(true);
  const [reviewingProposalId, setReviewingProposalId] = useState(null);
  const [proposalConsent, setProposalConsent] = useState({
    area: true,
    category: false,
    description: false,
    images: false,
    contact: false,
    contactMethod: 'phone',
    contactValue: '',
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [sharingContactId, setSharingContactId] = useState(null);
  const [contactMethod, setContactMethod] = useState('phone');
  const [contactValue, setContactValue] = useState('');
  const [contactError, setContactError] = useState('');
  const [sendingContact, setSendingContact] = useState(false);

  const loadCase = useCallback(async () => {
    try {
      const data = await apiClient.getMyReport();
      setReport(data);
      setError('');
    } catch {
      navigate('/case/check', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;
    apiClient
      .getMyReport()
      .then((data) => {
        if (active) {
          setReport(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setLoading(false);
          navigate('/case/check', { replace: true });
        }
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleWithdraw = async (referralId) => {
    try {
      await apiClient.withdrawConsent(referralId);
      await loadCase();
    } catch {
      setError(t('error.generic'));
    }
  };

  const handleAgreeProposal = async (referralId) => {
    try {
      await apiClient.grantProposalConsent(referralId, proposalConsent);
      setReviewingProposalId(null);
      await loadCase();
    } catch {
      setError(t('error.generic'));
    }
  };

  const handleDeleteCase = async () => {
    setDeleting(true);
    try {
      await apiClient.deleteMyReport();
      resetSurvivorState();
      setDeleteDialogOpen(false);
      navigate('/', { replace: true });
    } catch {
      setError(t('error.generic'));
      setDeleting(false);
    }
  };

  const handleOpenContactPrompt = (referralId) => {
    setSharingContactId(referralId);
    setContactMethod('phone');
    setContactValue('');
    setContactError('');
  };

  const handleSendContact = async (referralId) => {
    if (!contactValue.trim()) {
      setContactError(t('caseStatus.contactRequired'));
      return;
    }
    setSendingContact(true);
    setContactError('');
    try {
      await apiClient.shareReferralContact(referralId, {
        contactMethod,
        contactValue,
      });
      setSharingContactId(null);
      setContactValue('');
      await loadCase();
    } catch {
      setError(t('error.generic'));
    } finally {
      setSendingContact(false);
    }
  };

  const proposals = (report?.referrals || []).filter((r) => r.status === 'pending_consent');
  const activeReferrals = (report?.referrals || []).filter((r) => r.status !== 'pending_consent');

  return (
    <SurvivorLayout showBack onBack={() => navigate('/hub')}>
      <div className="row-between">
        <h1 className="text-h1">{t('caseStatus.title')}</h1>
        {report ? (
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            style={{
              minHeight: 40,
              padding: '0 var(--space-12)',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--color-neutral-300)',
              background: 'var(--color-neutral-50)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'var(--font-mono)',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <span>{showCode ? report.caseCode : maskCaseCode(report.caseCode)}</span>
            {showCode ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
          </button>
        ) : null}
      </div>

      {error ? <ErrorBanner onRetry={loadCase}>{error}</ErrorBanner> : null}

      {loading ? (
        <p className="text-body">{t('common.loading')}</p>
      ) : report ? (
        <div className="stack-24">
          {/* Submitted Case Summary (View Case Details) */}
          <section className="panel-card stack-12" aria-label={t('caseStatus.detailsTitle')}>
            <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
              <div className="stack-8" style={{ gap: 2 }}>
                <h2 className="text-h3">{t('caseStatus.detailsTitle')}</h2>
                {report.createdAt ? (
                  <span className="text-caption">
                    {t('caseStatus.submittedAt')}: {new Date(report.createdAt).toLocaleString()}
                  </span>
                ) : null}
              </div>
              <Button
                type="button"
                variant="tertiary"
                size="sm"
                icon={
                  showCaseDetails ? (
                    <ChevronUp size={16} aria-hidden="true" />
                  ) : (
                    <ChevronDown size={16} aria-hidden="true" />
                  )
                }
                onClick={() => setShowCaseDetails((v) => !v)}
              >
                {showCaseDetails ? t('caseStatus.hideDetails') : t('caseStatus.showDetails')}
              </Button>
            </div>

            {showCaseDetails ? (
              <div className="stack-12" style={{ paddingTop: 'var(--space-8)', borderTop: '1px solid var(--color-neutral-200)' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
                  {report.areaName ? (
                    <div className="stack-8" style={{ gap: 4 }}>
                      <span className="text-caption">{t('caseStatus.areaLabel')}</span>
                      <span className="row-8 text-label">
                        <MapPin size={15} aria-hidden="true" />
                        <span>{isAm && report.areaNameAm ? report.areaNameAm : report.areaName}</span>
                      </span>
                    </div>
                  ) : null}

                  {report.category ? (
                    <div className="stack-8" style={{ gap: 4 }}>
                      <span className="text-caption">{t('caseStatus.categoryLabel')}</span>
                      <span className="text-label">
                        {isAm && report.category.labelAm ? report.category.labelAm : report.category.labelEn}
                      </span>
                    </div>
                  ) : null}
                </div>

                {report.services?.length > 0 ? (
                  <div className="stack-8" style={{ gap: 6 }}>
                    <span className="text-caption">{t('caseStatus.servicesLabel')}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {report.services.map((svc) => (
                        <span key={svc} className="service-pill">
                          <ServiceIcon service={svc} size={15} />
                          <span>{t(`help.${svc}`)}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="stack-8" style={{ gap: 4 }}>
                  <span className="text-caption">{t('caseStatus.notesLabel')}</span>
                  <p
                    className="text-body"
                    style={{
                      margin: 0,
                      padding: 'var(--space-12)',
                      borderRadius: 'var(--radius-8)',
                      backgroundColor: 'var(--color-neutral-50)',
                      color: report.description ? 'var(--color-neutral-900)' : 'var(--color-neutral-500)',
                    }}
                  >
                    {report.description || t('caseStatus.noNotes')}
                  </p>
                </div>

                {report.images?.length > 0 ? (
                  <div className="stack-8">
                    <span className="text-caption">
                      {t('caseStatus.imagesLabel')} ({report.images.length})
                    </span>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                        gap: 'var(--space-8)',
                      }}
                    >
                      {report.images.map((img) => (
                        <div
                          key={img.id}
                          style={{
                            borderRadius: 'var(--radius-8)',
                            border: '1px solid var(--color-neutral-200)',
                            overflow: 'hidden',
                            backgroundColor: 'var(--color-neutral-50)',
                          }}
                        >
                          <img
                            src={img.dataUrl}
                            alt={img.name}
                            style={{ width: '100%', height: 96, objectFit: 'cover', display: 'block' }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>

          {report.inCoordinatorQueue ? (
            <InfoBanner>{t('caseStatus.coordinatorWaiting')}</InfoBanner>
          ) : null}

          {proposals.map((prop) => {
            const orgName = isAm && prop.organizationNameAm ? prop.organizationNameAm : prop.organizationName;
            const isReviewing = reviewingProposalId === prop.id;

            return (
              <div
                key={prop.id}
                className="stack-12"
                style={{
                  padding: 'var(--space-16)',
                  borderRadius: 'var(--radius-12)',
                  backgroundColor: 'var(--color-accent-50)',
                  border: '1px solid #f4dbb2',
                }}
              >
                <div className="row-between">
                  <span className="text-h3">{t('caseStatus.proposalTitle')}</span>
                  <StatusBadge status={prop.status} />
                </div>
                <p className="text-body">
                  {t('caseStatus.proposalBody', {
                    org: orgName,
                    service: t(`help.${prop.service}`),
                  })}
                </p>

                {isReviewing ? (
                  <div
                    className="stack-12"
                    style={{
                      padding: 'var(--space-12)',
                      backgroundColor: 'var(--color-white)',
                      borderRadius: 'var(--radius-8)',
                    }}
                  >
                    <ToggleRow
                      label={t('consent.shareArea')}
                      checked={proposalConsent.area}
                      onChange={(v) => setProposalConsent((p) => ({ ...p, area: v }))}
                    />
                    <ToggleRow
                      label={t('consent.shareCategory')}
                      disabled={!report.hasCategory}
                      checked={proposalConsent.category}
                      onChange={(v) => setProposalConsent((p) => ({ ...p, category: v }))}
                    />
                    <ToggleRow
                      label={t('consent.shareDescription')}
                      disabled={!report.hasDescription}
                      checked={proposalConsent.description}
                      onChange={(v) => setProposalConsent((p) => ({ ...p, description: v }))}
                    />
                    <ToggleRow
                      label={t('consent.shareImages', { count: report.imageCount || 0 })}
                      disabled={!report.imageCount}
                      checked={proposalConsent.images}
                      onChange={(v) => setProposalConsent((p) => ({ ...p, images: v }))}
                    />
                    <ToggleRow
                      label={t('consent.shareContact')}
                      sublabel={t('consent.shareContactHint')}
                      checked={proposalConsent.contact}
                      onChange={(v) => setProposalConsent((p) => ({ ...p, contact: v }))}
                    />
                    {proposalConsent.contact ? (
                      <div className="stack-8">
                        <select
                          aria-label={t('consent.contactMethod')}
                          className="field-select"
                          value={proposalConsent.contactMethod}
                          onChange={(e) =>
                            setProposalConsent((p) => ({ ...p, contactMethod: e.target.value }))
                          }
                        >
                          <option value="phone">{t('consent.methodPhone')}</option>
                          <option value="sms">{t('consent.methodSms')}</option>
                          <option value="callback">{t('consent.methodSafeWord')}</option>
                        </select>
                        <input
                          type="text"
                          className="field-input"
                          placeholder={t('consent.contactPlaceholder')}
                          value={proposalConsent.contactValue}
                          onChange={(e) =>
                            setProposalConsent((p) => ({ ...p, contactValue: e.target.value }))
                          }
                        />
                      </div>
                    ) : null}
                    <div className="stack-8">
                      <Button
                        variant="primary"
                        size="lg"
                        fullWidth
                        onClick={() => handleAgreeProposal(prop.id)}
                      >
                        {t('consent.agreeAndSend')}
                      </Button>
                      <Button
                        variant="tertiary"
                        size="md"
                        fullWidth
                        onClick={() => setReviewingProposalId(null)}
                      >
                        {t('common.cancel')}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="row-12" style={{ flexWrap: 'wrap' }}>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setReviewingProposalId(prop.id)}
                    >
                      {t('caseStatus.reviewAgree')}
                    </Button>
                    <Button
                      variant="tertiary"
                      size="md"
                      onClick={() => handleWithdraw(prop.id)}
                    >
                      {t('caseStatus.notNow')}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}

          {activeReferrals.length === 0 && proposals.length === 0 ? (
            <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
              {t('caseStatus.noReferrals')}
            </p>
          ) : (
            <div className="stack-12">
              {activeReferrals.map((ref) => {
                const orgName =
                  isAm && ref.organizationNameAm ? ref.organizationNameAm : ref.organizationName;
                const canWithdraw = ref.status !== 'resolved' && ref.status !== 'withdrawn';

                return (
                  <article key={ref.id} className="org-card">
                    <div className="row-between" style={{ flexWrap: 'wrap' }}>
                      <span className="service-pill">
                        <ServiceIcon service={ref.service} size={15} />
                        <span>{t(`help.${ref.service}`)}</span>
                      </span>
                      <StatusBadge status={ref.status} />
                    </div>

                    <div className="stack-8" style={{ gap: 4 }}>
                      <h2 className="text-h3">{orgName}</h2>
                      <span className="text-caption">
                        {t('caseStatus.lastUpdated')}:{' '}
                        {new Date(ref.updatedAt).toLocaleString()}
                      </span>
                      {(ref.organizationPhone || ref.organizationHours) ? (
                        <div className="row-12 text-caption" style={{ flexWrap: 'wrap', paddingTop: 2 }}>
                          {ref.organizationPhone ? (
                            <span className="row-8" style={{ gap: 4 }}>
                              <Phone size={13} aria-hidden="true" />
                              <span>{t('caseStatus.orgPhone')}: {ref.organizationPhone}</span>
                            </span>
                          ) : null}
                          {ref.organizationHours ? (
                            <span className="row-8" style={{ gap: 4 }}>
                              <Clock size={13} aria-hidden="true" />
                              <span>{t('caseStatus.orgHours')}: {ref.organizationHours}</span>
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>

                    {ref.events?.length > 0 ? (
                      <div
                        className="stack-8"
                        style={{
                          padding: 'var(--space-12)',
                          borderRadius: 'var(--radius-8)',
                          backgroundColor: 'var(--color-neutral-50)',
                          border: '1px solid var(--color-neutral-200)',
                        }}
                      >
                        <span className="text-caption" style={{ fontWeight: 600 }}>
                          {t('caseStatus.updatesHistory')}
                        </span>
                        <ul style={{ margin: 0, paddingLeft: 18 }} className="stack-8">
                          {ref.events.map((ev, idx) => (
                            <li key={`${ref.id}-ev-${idx}`} className="text-caption">
                              {ev.toStatus ? <strong>{t(`status.${ev.toStatus}`)}</strong> : null}
                              {ev.note ? (ev.toStatus ? ` — ${ev.note}` : ev.note) : ''}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {/* Prompt to share contact once org has received/accepted the referral */}
                    {(ref.status === 'accepted' ||
                      ref.status === 'in_progress' ||
                      ref.status === 'clarification_requested') &&
                    !ref.hasSharedContact ? (
                      <div
                        className="stack-12"
                        style={{
                          padding: 'var(--space-12)',
                          borderRadius: 'var(--radius-8)',
                          backgroundColor: 'var(--color-primary-50)',
                          border: '1px solid var(--color-primary-100)',
                        }}
                      >
                        <p className="text-body" style={{ fontWeight: 500 }}>
                          {ref.status === 'clarification_requested'
                            ? t('caseStatus.contactPromptClarify', { org: orgName })
                            : t('caseStatus.contactPromptAccepted', { org: orgName })}
                        </p>

                        {sharingContactId === ref.id ? (
                          <div className="stack-12">
                            {contactError ? <ErrorBanner>{contactError}</ErrorBanner> : null}

                            <div className="field-group">
                              <label htmlFor={`deferred-method-${ref.id}`} className="field-label">
                                {t('consent.contactMethod')}
                              </label>
                              <select
                                id={`deferred-method-${ref.id}`}
                                className="field-select"
                                value={contactMethod}
                                onChange={(e) => setContactMethod(e.target.value)}
                              >
                                <option value="phone">{t('consent.methodPhone')}</option>
                                <option value="sms">{t('consent.methodSms')}</option>
                                <option value="callback">{t('consent.methodSafeWord')}</option>
                              </select>
                            </div>

                            <div className="field-group">
                              <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                                <label htmlFor={`deferred-value-${ref.id}`} className="field-label">
                                  {t('consent.contactValue')}
                                </label>
                                {demoMode ? (
                                  <Button
                                    type="button"
                                    variant="tertiary"
                                    size="sm"
                                    onClick={() => {
                                      setContactMethod('phone');
                                      setContactValue('+251 911 000 123');
                                      setContactError('');
                                    }}
                                  >
                                    {t('demo.fillContact')}
                                  </Button>
                                ) : null}
                              </div>
                              <input
                                id={`deferred-value-${ref.id}`}
                                type="text"
                                className="field-input"
                                placeholder={t('consent.contactPlaceholder')}
                                value={contactValue}
                                onChange={(e) => {
                                  setContactValue(e.target.value);
                                  setContactError('');
                                }}
                              />
                            </div>

                            <div className="stack-8">
                              <Button
                                variant="primary"
                                size="md"
                                fullWidth
                                loading={sendingContact}
                                onClick={() => handleSendContact(ref.id)}
                              >
                                {t('caseStatus.sendContact')}
                              </Button>
                              <Button
                                variant="tertiary"
                                size="md"
                                fullWidth
                                disabled={sendingContact}
                                onClick={() => setSharingContactId(null)}
                              >
                                {t('common.cancel')}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <Button
                              variant="primary"
                              size="md"
                              icon={<Phone size={16} aria-hidden="true" />}
                              onClick={() => handleOpenContactPrompt(ref.id)}
                            >
                              {t('caseStatus.shareContactNow')}
                            </Button>
                          </div>
                        )}
                      </div>
                    ) : ref.hasSharedContact && ref.status !== 'withdrawn' ? (
                      <div
                        className="row-8 text-caption"
                        style={{ color: 'var(--color-success-700)', fontWeight: 600 }}
                      >
                        <CheckCircle2 size={16} aria-hidden="true" />
                        <span>{t('caseStatus.contactSharedLabel')}</span>
                      </div>
                    ) : null}

                    {canWithdraw ? (
                      <div style={{ paddingTop: 'var(--space-8)', borderTop: '1px solid var(--color-neutral-300)' }}>
                        <Button
                          variant="destructive-text"
                          size="md"
                          onClick={() => handleWithdraw(ref.id)}
                        >
                          {t('caseStatus.stopSharing')}
                        </Button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}

          <div style={{ paddingTop: 'var(--space-16)', borderTop: '1px solid var(--color-neutral-300)' }}>
            <Button
              variant="destructive"
              size="lg"
              fullWidth
              icon={<Trash2 size={18} aria-hidden="true" />}
              onClick={() => setDeleteDialogOpen(true)}
            >
              {t('caseStatus.deleteCase')}
            </Button>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t('caseStatus.deleteTitle')}
        body={t('caseStatus.deleteBody')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('caseStatus.deleteConfirm')}
        onCancel={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteCase}
        loading={deleting}
      />
    </SurvivorLayout>
  );
}
