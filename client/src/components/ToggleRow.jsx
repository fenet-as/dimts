import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function ToggleRow({ label, sublabel = '', checked, disabled = false, onChange }) {
  const { t } = useTranslation();

  return (
    <div className="toggle-row">
      <div className="stack-8" style={{ gap: 2, flex: 1 }}>
        <span className="text-body" style={{ fontWeight: 500 }}>
          {label}
        </span>
        {sublabel ? <span className="text-caption">{sublabel}</span> : null}
      </div>

      <div className="toggle-control">
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={label}
          disabled={disabled}
          className={`toggle-track ${checked ? 'on' : ''}`}
          onClick={() => onChange(!checked)}
        >
          <span className="toggle-pill">
            <span className="toggle-thumb">
              {checked ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : null}
            </span>
          </span>
        </button>
        <span className="toggle-state-text">{checked ? t('common.on') : t('common.off')}</span>
      </div>
    </div>
  );
}
