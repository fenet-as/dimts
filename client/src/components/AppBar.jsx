import { ChevronLeft, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from './LanguageToggle';
import { QuickExit } from './QuickExit';

export function AppBar({ onBack, showBack = false, showExitTooltip = false }) {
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
            <span className="app-bar-brand-mark" aria-hidden="true">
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
