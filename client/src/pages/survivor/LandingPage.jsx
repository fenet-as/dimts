import { ArrowRight, Globe, Lock, SlidersHorizontal } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { Button } from '../../components/Button';
import { useAppState } from '../../state/AppStateContext';

export function LandingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { resetSurvivorState } = useAppState();

  const handleStart = () => {
    resetSurvivorState();
    navigate('/intake/support');
  };

  return (
    <SurvivorLayout wide showExitTooltip>
      <div className="landing-hero-grid">
        <div className="stack-24">
          <div className="stack-12">
            <h1 className="text-display">{t('landing.title')}</h1>
            <p className="text-body-l" style={{ color: 'var(--color-neutral-700)' }}>
              {t('landing.body')}
            </p>
          </div>

          <div className="landing-cta-row">
            <Button
              variant="primary"
              size="lg"
              icon={<ArrowRight size={18} aria-hidden="true" />}
              onClick={handleStart}
            >
              {t('landing.findHelp')}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/case/check')}
            >
              {t('landing.checkExisting')}
            </Button>
          </div>
        </div>

        <aside className="panel-card stack-16">
          <div className="row-12">
            <span className="choice-card-icon">
              <Lock size={19} aria-hidden="true" />
            </span>
            <span className="text-body" style={{ fontWeight: 500 }}>
              {t('landing.reassurePrivate')}
            </span>
          </div>

          <div className="row-12">
            <span className="choice-card-icon">
              <SlidersHorizontal size={19} aria-hidden="true" />
            </span>
            <span className="text-body" style={{ fontWeight: 500 }}>
              {t('landing.reassureControl')}
            </span>
          </div>

          <div className="row-12">
            <span className="choice-card-icon">
              <Globe size={19} aria-hidden="true" />
            </span>
            <span className="text-body" style={{ fontWeight: 500 }}>
              {t('landing.reassureLang')}
            </span>
          </div>
        </aside>
      </div>

      <div
        className="row-between"
        style={{
          marginTop: 'auto',
          paddingTop: 'var(--space-24)',
          borderTop: '1px solid var(--color-neutral-300)',
          flexWrap: 'wrap',
        }}
      >
        <p className="text-caption">{t('common.syntheticNotice')}</p>
        <Link to="/staff/login" className="text-label">
          {t('nav.staffPortal')}
        </Link>
      </div>
    </SurvivorLayout>
  );
}
