import { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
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
  const { resetSurvivorState } = useAppState();
  const isAm = i18n.language === 'am';

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCode, setShowCode] = useState(false);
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

  const proposals = (report?.referrals || []).filter((r) => r.status === 'pending_consent');
  const activeReferrals = (report?.referrals || []).filter((r) => r.status !== 'pending_consent');

  return (
    <SurvivorLayout showBack onBack={() => navigate('/')}>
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
                  border: '1px solid #f0d4a4',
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
                      checked={proposalConsent.contact}
                      onChange={(v) => setProposalConsent((p) => ({ ...p, contact: v }))}
                    />
                    {proposalConsent.contact ? (
                      <input
                        type="text"
                        className="field-input"
                        placeholder={t('consent.contactPlaceholder')}
                        value={proposalConsent.contactValue}
                        onChange={(e) =>
                          setProposalConsent((p) => ({ ...p, contactValue: e.target.value }))
                        }
                      />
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
                    </div>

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
