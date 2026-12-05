import { Lock, SlidersHorizontal, Globe } from 'lucide-react';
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
    <SurvivorLayout
      showExitTooltip
      stickyFooter={
        <>
          <Button variant="primary" size="lg" fullWidth onClick={handleStart}>
            {t('landing.findHelp')}
          </Button>
          <Button variant="tertiary" size="lg" fullWidth onClick={() => navigate('/case/check')}>
            {t('landing.checkExisting')}
          </Button>
        </>
      }
    >
      {/* Calm abstract SVG illustration (< 2KB, no distressing figures) */}
      <div
        style={{
          height: 140,
          borderRadius: 'var(--radius-12)',
          backgroundColor: 'var(--color-primary-50)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
        aria-hidden="true"
      >
        <svg width="240" height="120" viewBox="0 0 240 120" fill="none">
          <circle cx="80" cy="60" r="44" fill="#E9A6B5" fillOpacity="0.45" />
          <circle cx="135" cy="56" r="36" fill="#493568" fillOpacity="0.16" />
          <path
            d="M44 86C68 58 102 58 124 78C144 96 172 90 198 62"
            stroke="#493568"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="stack-12">
        <h1 className="text-display">{t('landing.title')}</h1>
        <p className="text-body-l" style={{ color: 'var(--color-neutral-700)' }}>
          {t('landing.body')}
        </p>
      </div>

      <div className="stack-12">
        <div className="row-12">
          <span className="choice-card-icon">
            <Lock size={20} aria-hidden="true" />
          </span>
          <span className="text-body">{t('landing.reassurePrivate')}</span>
        </div>
        <div className="row-12">
          <span className="choice-card-icon">
            <SlidersHorizontal size={20} aria-hidden="true" />
          </span>
          <span className="text-body">{t('landing.reassureControl')}</span>
        </div>
        <div className="row-12">
          <span className="choice-card-icon">
            <Globe size={20} aria-hidden="true" />
          </span>
          <span className="text-body">{t('landing.reassureLang')}</span>
        </div>
      </div>

      <div
        className="stack-8"
        style={{
          marginTop: 'auto',
          paddingTop: 'var(--space-16)',
          borderTop: '1px solid var(--color-neutral-300)',
        }}
      >
        <p className="text-caption">{t('common.syntheticNotice')}</p>
        <div>
          <Link to="/staff/login" className="text-label">
            {t('nav.staffPortal')}
          </Link>
        </div>
      </div>
    </SurvivorLayout>
  );
}
