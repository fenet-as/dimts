import { useRef } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function PinInput({ label, value, onChange, revealed = false, onToggleReveal, idPrefix = 'pin' }) {
  const { t } = useTranslation();
  const refs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const setDigitAt = (index, char) => {
    const clean = char.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      onChange(next.join(''));
      return;
    }

    if (clean.length > 1) {
      const next = clean.slice(0, 6).split('');
      while (next.length < 6) next.push('');
      onChange(next.join(''));
      const focusIdx = Math.min(clean.length, 5);
      refs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    onChange(next.join(''));
    if (index < 5) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      refs.current[index + 1]?.focus();
    }
  };

  return (
    <div className="field-group">
      <div className="row-between">
        <label htmlFor={`${idPrefix}-0`} className="field-label">
          {label}
        </label>
        {onToggleReveal ? (
          <button
            type="button"
            className="btn btn-tertiary btn-md"
            style={{ minHeight: 36, padding: '0 8px' }}
            onClick={onToggleReveal}
          >
            {revealed ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            <span>{revealed ? t('pin.hidePin') : t('pin.showPin')}</span>
          </button>
        ) : null}
      </div>

      <div className="pin-boxes">
        {digits.map((digit, i) => (
          <input
            key={i}
            id={`${idPrefix}-${i}`}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type={revealed ? 'text' : 'password'}
            inputMode="numeric"
            autoComplete="off"
            maxLength={6}
            value={digit}
            aria-label={`${label} ${i + 1}`}
            className="pin-box"
            onChange={(e) => setDigitAt(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
          />
        ))}
      </div>
    </div>
  );
}
