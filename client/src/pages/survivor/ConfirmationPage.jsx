import { CheckCircle2, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { CaseCodeDisplay } from '../../components/CaseCodeDisplay';
import { StatusBadge } from '../../components/StatusBadge';
import { InfoBanner, WarningBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { useAppState } from '../../state/AppStateContext';

export function ConfirmationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { intake, resetSurvivorState, triggerQuickExit } = useAppState();

  const handleDone = () => {
    resetSurvivorState();
    navigate('/hub');
  };

  return (
    <SurvivorLayout
      stickyFooter={
        <>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            icon={<LogOut size={18} aria-hidden="true" />}
            onClick={triggerQuickExit}
          >
            {t('nav.quickExit')}
          </Button>
          <Button variant="secondary" size="lg" fullWidth onClick={() => navigate('/case/status')}>
            {t('confirmation.checkCaseNow')}
          </Button>
          <Button variant="tertiary" size="lg" fullWidth onClick={handleDone}>
            {t('common.done')}
          </Button>
        </>
      }
    >
      <div className="stack-12" style={{ alignItems: 'flex-start' }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 'var(--radius-12)',
            backgroundColor: 'var(--color-success-50)',
            color: 'var(--color-success-700)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CheckCircle2 size={28} aria-hidden="true" />
        </div>
        <h1 className="text-h1">{t('confirmation.title')}</h1>
        <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
          {t('confirmation.body')}
        </p>
      </div>

      {intake.caseCode ? (
        <CaseCodeDisplay caseCode={intake.caseCode} pin={intake.pin} />
      ) : null}

      <WarningBanner>{t('confirmation.quickExitHint')}</WarningBanner>

      {intake.coordinatorRequested || intake.needsCoordinator ? (
        <InfoBanner>{t('confirmation.coordinatorQueued')}</InfoBanner>
      ) : null}

      {intake.createdReferralsSummary && intake.createdReferralsSummary.length > 0 ? (
        <section className="stack-12">
          <h2 className="text-h3">{t('confirmation.sentListTitle')}</h2>
          <div className="stack-8">
            {intake.createdReferralsSummary.map((item, idx) => (
              <div
                key={idx}
                className="row-between"
                style={{
                  padding: 'var(--space-12)',
                  border: '1px solid var(--color-neutral-300)',
                  borderRadius: 'var(--radius-12)',
                }}
              >
                <div className="stack-8" style={{ gap: 2 }}>
                  <span className="text-body" style={{ fontWeight: 600 }}>
                    {item.organizationName}
                  </span>
                  <span className="text-caption">{t(`help.${item.service}`)}</span>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </SurvivorLayout>
  );
}
