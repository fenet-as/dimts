import { ArrowRight, Building2, Globe, Lock, Shield, SlidersHorizontal } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { DimtsLogo } from '../../components/DimtsLogo';
import { SafetyStrip } from '../../components/SafetyStrip';
import { LanguageToggle } from '../../components/LanguageToggle';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useAppState } from '../../state/AppStateContext';

export function WelcomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { demoMode, toggleDemoMode } = useAppState();

  return (
    <div className="welcome-shell">
      <div className="app-bar-sticky">
        <SafetyStrip />
        <header className="welcome-header">
          <div className="welcome-header-inner">
            <Link to="/" className="row-8" style={{ textDecoration: 'none' }}>
              <DimtsLogo size={36} />
              <span className="app-bar-title">{t('app.title')}</span>
            </Link>

            <nav className="welcome-nav-links" aria-label={t('app.title')}>
              <Link to="/hub" className="welcome-nav-link">
                {t('nav.hub')}
              </Link>
              <Link to="/staff/login" className="welcome-nav-link">
                {t('nav.staffPortal')}
              </Link>
            </nav>

            <div className="row-8">
              <ThemeToggle />
              <LanguageToggle />
            </div>
          </div>
        </header>
      </div>

      <main className="welcome-main">
        <section className="welcome-hero">
          <div className="stack-24">
            <span className="welcome-eyebrow">{t('welcome.eyebrow')}</span>

            <div className="stack-16">
              <h1 className="welcome-hero-title">{t('welcome.heroTitle')}</h1>
              <p className="text-body-l" style={{ color: 'var(--color-neutral-700)' }}>
                {t('welcome.heroBody')}
              </p>
            </div>

            <div className="welcome-cta-group">
              <Button
                variant="primary"
                size="lg"
                icon={<ArrowRight size={18} aria-hidden="true" />}
                onClick={() => navigate('/hub')}
              >
                {t('welcome.enterHub')}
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

          <aside className="welcome-how-card">
            <div className="welcome-how-header">
              <span className="text-h3" style={{ color: 'var(--color-primary-700)' }}>
                {t('welcome.howTitle')}
              </span>
              <Shield size={20} style={{ color: 'var(--color-primary-700)' }} aria-hidden="true" />
            </div>

            <div className="welcome-how-list">
              <div className="welcome-step-row">
                <span className="welcome-step-num" aria-hidden="true">01</span>
                <div className="stack-8" style={{ gap: 2 }}>
                  <span className="text-h3" style={{ fontSize: 16 }}>{t('welcome.step1Title')}</span>
                  <span className="text-caption">{t('welcome.step1Desc')}</span>
                </div>
              </div>

              <div className="welcome-step-row">
                <span className="welcome-step-num" aria-hidden="true">02</span>
                <div className="stack-8" style={{ gap: 2 }}>
                  <span className="text-h3" style={{ fontSize: 16 }}>{t('welcome.step2Title')}</span>
                  <span className="text-caption">{t('welcome.step2Desc')}</span>
                </div>
              </div>

              <div className="welcome-step-row">
                <span className="welcome-step-num" aria-hidden="true">03</span>
                <div className="stack-8" style={{ gap: 2 }}>
                  <span className="text-h3" style={{ fontSize: 16 }}>{t('welcome.step3Title')}</span>
                  <span className="text-caption">{t('welcome.step3Desc')}</span>
                </div>
              </div>
            </div>
          </aside>
        </section>

        <section className="welcome-pillars" aria-label={t('welcome.eyebrow')}>
          <div className="welcome-pillar-card">
            <span className="choice-card-icon">
              <Lock size={20} aria-hidden="true" />
            </span>
            <p className="text-body" style={{ fontWeight: 600 }}>
              {t('landing.reassurePrivate')}
            </p>
          </div>

          <div className="welcome-pillar-card">
            <span className="choice-card-icon">
              <SlidersHorizontal size={20} aria-hidden="true" />
            </span>
            <p className="text-body" style={{ fontWeight: 600 }}>
              {t('landing.reassureControl')}
            </p>
          </div>

          <div className="welcome-pillar-card">
            <span className="choice-card-icon">
              <Globe size={20} aria-hidden="true" />
            </span>
            <p className="text-body" style={{ fontWeight: 600 }}>
              {t('landing.reassureLang')}
            </p>
          </div>
        </section>

        {/* Dedicated Staff & Organization entry on the landing page */}
        <section
          className="panel-card row-between"
          style={{ flexWrap: 'wrap', gap: 'var(--space-16)' }}
        >
          <div className="row-12">
            <span className="choice-card-icon">
              <Building2 size={20} aria-hidden="true" />
            </span>
            <div className="stack-8" style={{ gap: 2 }}>
              <h2 className="text-h3">{t('staff.portalTitle')}</h2>
              <span className="text-caption">{t('staff.org.regNotice')}</span>
            </div>
          </div>
          <div className="row-12" style={{ flexWrap: 'wrap' }}>
            <Link to="/staff/login">
              <Button variant="secondary" size="md">
                {t('staff.signIn')}
              </Button>
            </Link>
            <Link to="/org/register">
              <Button variant="tertiary" size="md">
                {t('staff.registerOrg')}
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="welcome-footer">
        <div className="welcome-footer-inner">
          <p className="text-caption" style={{ margin: 0 }}>{t('common.syntheticNotice')}</p>
          <div className="row-12" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
            <Link to="/hub" className="text-label">{t('nav.hub')}</Link>
            <Link to="/staff/login" className="text-label">{t('nav.staffPortal')}</Link>
            <button
              type="button"
              onClick={toggleDemoMode}
              className="text-caption"
              style={{
                border: 'none',
                background: 'transparent',
                padding: '8px 4px',
                minHeight: 44,
                textDecoration: 'underline',
                color: demoMode ? 'var(--color-link)' : 'var(--color-neutral-500)',
              }}
            >
              {demoMode ? t('demo.modeOn') : t('demo.modeOff')}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
