import { useState } from 'react';
import { Info, TriangleAlert, Lock, ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';

export function InfoBanner({ children }) {
  return (
    <div className="banner banner-info" role="status">
      <Info size={20} className="banner-icon" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function WarningBanner({ children }) {
  return (
    <div className="banner banner-warning" role="status">
      <TriangleAlert size={20} className="banner-icon" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  );
}

export function ErrorBanner({ children, onRetry }) {
  const { t } = useTranslation();
  return (
    <div className="banner banner-error" role="alert">
      <TriangleAlert size={20} className="banner-icon" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
      <div className="stack-8" style={{ flex: 1 }}>
        <div>{children}</div>
        {onRetry ? (
          <div>
            <Button variant="secondary" size="md" onClick={onRetry}>
              {t('common.retry')}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function PrivacyNote({ children }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <div className="privacy-note">
      <button
        type="button"
        className="privacy-note-trigger"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="row-8">
          <Lock size={16} aria-hidden="true" />
          <span>{t('common.privacyToggle')}</span>
        </span>
        {open ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
      </button>
      {open ? <div className="privacy-note-body">{children}</div> : null}
    </div>
  );
}
