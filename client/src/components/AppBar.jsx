import { ChevronLeft, Menu, Shield, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from './LanguageToggle';
import { QuickExit } from './QuickExit';

export function AppBar({
  onBack,
  showBack = false,
  showExitTooltip = false,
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
          ) : (
            <span className="app-bar-brand-mark app-bar-desktop-hide" aria-hidden="true">
              <Shield size={18} strokeWidth={2.2} />
            </span>
          )}

          <span className="app-bar-title">{t('app.title')}</span>
        </div>

        <div className="app-bar-right">
          <LanguageToggle />
          <QuickExit showTooltip={showExitTooltip} />
        </div>
      </div>
    </header>
  );
}
