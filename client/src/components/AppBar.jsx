import { ChevronLeft, Menu, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DimtsLogo } from './DimtsLogo';
import { SafetyStrip } from './SafetyStrip';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

export function AppBar({
  onBack,
  showBack = false,
  menuOpen = false,
  onToggleMenu,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="app-bar-sticky">
      <SafetyStrip />
      <div className="app-bar">
        <div className="app-bar-left">
          {onToggleMenu ? (
            <button
              type="button"
              className="app-bar-menu-btn"
              aria-expanded={menuOpen}
              aria-label={t('nav.menu')}
              onClick={onToggleMenu}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          ) : null}

          {showBack ? (
            <button
              type="button"
              className="app-bar-back"
              onClick={handleBack}
              aria-label={t('nav.back')}
            >
              <ChevronLeft size={22} strokeWidth={2} aria-hidden="true" />
            </button>
          ) : null}

          <Link to="/" className="row-8" style={{ textDecoration: 'none', minWidth: 0 }}>
            <DimtsLogo size={34} className="app-bar-desktop-hide" />
            <span className="app-bar-title">{t('app.title')}</span>
          </Link>
        </div>

        <div className="app-bar-right">
          <ThemeToggle />
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
