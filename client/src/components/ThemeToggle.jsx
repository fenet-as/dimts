import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppState } from '../state/AppStateContext';

export function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useAppState();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className="lang-pill"
      aria-label={isDark ? t('nav.lightMode') : t('nav.darkMode')}
      title={isDark ? t('nav.lightMode') : t('nav.darkMode')}
      onClick={toggleTheme}
    >
      {isDark ? <Sun size={18} strokeWidth={2} aria-hidden="true" /> : <Moon size={18} strokeWidth={2} aria-hidden="true" />}
    </button>
  );
}
