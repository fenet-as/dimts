import {
  ArrowRight,
  FileCheck2,
  FilePlus2,
  Globe,
  Lock,
  Phone,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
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
    <SurvivorLayout wide>
      <div className="stack-8">
        <h1 className="text-display">{t('landing.title')}</h1>
        <p className="text-body-l" style={{ color: 'var(--color-neutral-700)', maxWidth: 680 }}>
          {t('landing.body')}
        </p>
      </div>

      {/* Survivor action cards */}
      <div className="landing-cards-grid">
        <button
          type="button"
          className="landing-action-card featured"
          onClick={handleStart}
        >
          <span className="choice-card-icon" style={{ backgroundColor: 'var(--color-white)' }}>
            <FilePlus2 size={22} aria-hidden="true" />
          </span>
          <div className="row-between" style={{ alignItems: 'flex-end' }}>
            <div className="stack-8" style={{ gap: 4 }}>
              <span className="text-h2">{t('landing.findHelp')}</span>
              <span className="text-caption">{t('landing.reassurePrivate')}</span>
            </div>
            <span className="landing-card-arrow" aria-hidden="true">
              <ArrowRight size={18} />
            </span>
          </div>
        </button>

        <button
          type="button"
          className="landing-action-card"
          onClick={() => navigate('/case/check')}
        >
          <span className="choice-card-icon">
            <FileCheck2 size={22} aria-hidden="true" />
          </span>
          <div className="row-between" style={{ alignItems: 'flex-end' }}>
            <div className="stack-8" style={{ gap: 4 }}>
              <span className="text-h2">{t('landing.checkExisting')}</span>
              <span className="text-caption">{t('checkCase.helper')}</span>
            </div>
            <span className="landing-card-arrow" aria-hidden="true">
              <ArrowRight size={18} />
            </span>
          </div>
        </button>

        <Link to="/ai-support" className="landing-action-card">
          <span className="choice-card-icon">
            <Sparkles size={22} aria-hidden="true" />
          </span>
          <div className="row-between" style={{ alignItems: 'flex-end' }}>
            <div className="stack-8" style={{ gap: 4 }}>
              <span className="text-h2">{t('nav.aiSupport')}</span>
              <span className="text-caption">{t('aiSupport.subtitle')}</span>
            </div>
            <span className="landing-card-arrow" aria-hidden="true">
              <ArrowRight size={18} />
            </span>
          </div>
        </Link>

        <Link to="/emergency" className="landing-action-card">
          <span className="choice-card-icon" style={{ backgroundColor: 'var(--color-error-50)', color: 'var(--color-error-700)' }}>
            <Phone size={22} aria-hidden="true" />
          </span>
          <div className="row-between" style={{ alignItems: 'flex-end' }}>
            <div className="stack-8" style={{ gap: 4 }}>
              <span className="text-h2">{t('nav.emergencyInfo')}</span>
              <span className="text-caption">{t('emergency.subtitle')}</span>
            </div>
            <span className="landing-card-arrow" aria-hidden="true">
              <ArrowRight size={18} />
            </span>
          </div>
        </Link>
      </div>

      {/* Privacy & reassurance bar */}
      <div className="landing-trust-bar">
        <div className="row-12">
          <span className="choice-card-icon">
            <Lock size={18} aria-hidden="true" />
          </span>
          <span className="text-label">{t('landing.reassurePrivate')}</span>
        </div>
        <div className="row-12">
          <span className="choice-card-icon">
            <SlidersHorizontal size={18} aria-hidden="true" />
          </span>
          <span className="text-label">{t('landing.reassureControl')}</span>
        </div>
        <div className="row-12">
          <span className="choice-card-icon">
            <Globe size={18} aria-hidden="true" />
          </span>
          <span className="text-label">{t('landing.reassureLang')}</span>
        </div>
      </div>

      <p className="text-caption" style={{ marginTop: 'auto' }}>
        {t('common.syntheticNotice')}
      </p>
    </SurvivorLayout>
  );
}
