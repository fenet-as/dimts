import { ArrowRight, Globe, Lock, Phone, Scale, Shield, SlidersHorizontal } from 'lucide-react';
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
        </div>

        {/* Calm abstract SVG visual card (< 2KB, no distressing figures) */}
        <div className="landing-visual-card" aria-hidden="true">
          <svg width="240" height="160" viewBox="0 0 240 160" fill="none">
            <circle cx="92" cy="82" r="56" fill="#E9A6B5" fillOpacity="0.45" />
            <circle cx="152" cy="72" r="44" fill="#493568" fillOpacity="0.16" />
            <circle cx="122" cy="80" r="28" fill="#FFFFFF" fillOpacity="0.7" />
            <path
              d="M38 118C68 82 108 82 134 104C156 122 184 114 210 82"
              stroke="#493568"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* 3-column quick emergency bar matching reference card */}
      <section className="landing-emergency-bar" aria-label={t('emergency.title')}>
        <a href="tel:7711" className="landing-emergency-item">
          <span className="choice-card-icon">
            <Phone size={20} aria-hidden="true" />
          </span>
          <div className="stack-8" style={{ gap: 2 }}>
            <span className="text-h3">7711</span>
            <span className="text-caption">{t('emergency.helplineTitle')}</span>
          </div>
        </a>

        <a href="tel:991" className="landing-emergency-item">
          <span className="choice-card-icon">
            <Shield size={20} aria-hidden="true" />
          </span>
          <div className="stack-8" style={{ gap: 2 }}>
            <span className="text-h3">991</span>
            <span className="text-caption">{t('emergency.policeTitle')}</span>
          </div>
        </a>

        <a href="tel:+251115508394" className="landing-emergency-item">
          <span className="choice-card-icon">
            <Scale size={20} aria-hidden="true" />
          </span>
          <div className="stack-8" style={{ gap: 2 }}>
            <span className="text-h3" style={{ fontSize: 16 }}>+251 11 550 8394</span>
            <span className="text-caption">{t('emergency.ewlaTitle')}</span>
          </div>
        </a>
      </section>

      <div
        className="row-between"
        style={{
          marginTop: 'auto',
          paddingTop: 'var(--space-16)',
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
