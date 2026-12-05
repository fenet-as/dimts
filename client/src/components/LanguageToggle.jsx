import { useEffect, useRef, useState } from 'react';
import { Globe, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function LanguageToggle() {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const currentLang = i18n.language === 'en' ? 'en' : 'am';

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', onOutside);
    return () => window.removeEventListener('pointerdown', onOutside);
  }, [open]);

  const selectLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setOpen(false);
  };

  return (
    <div className="lang-toggle-wrap" ref={wrapRef}>
      <button
        type="button"
        className="lang-pill"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('app.langName')}
        onClick={() => setOpen((v) => !v)}
      >
        <Globe size={18} strokeWidth={2} aria-hidden="true" />
        <span>{currentLang === 'am' ? 'AM' : 'EN'}</span>
      </button>

      {open && (
        <div className="lang-menu" role="menu">
          <button
            type="button"
            role="menuitemradio"
            aria-checked={currentLang === 'am'}
            className={`lang-menu-item ${currentLang === 'am' ? 'active' : ''}`}
            onClick={() => selectLanguage('am')}
          >
            <span>አማርኛ (AM)</span>
            {currentLang === 'am' && <Check size={16} aria-hidden="true" />}
          </button>
          <button
            type="button"
            role="menuitemradio"
            aria-checked={currentLang === 'en'}
            className={`lang-menu-item ${currentLang === 'en' ? 'active' : ''}`}
            onClick={() => selectLanguage('en')}
          >
            <span>English (EN)</span>
            {currentLang === 'en' && <Check size={16} aria-hidden="true" />}
          </button>
        </div>
      )}
    </div>
  );
}
