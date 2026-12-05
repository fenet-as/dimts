import { useState } from 'react';
import { Copy, Check, Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import { WarningBanner } from './Banners';

export function CaseCodeDisplay({ caseCode, pin }) {
  const { t } = useTranslation();
  const [showPin, setShowPin] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      // Copies case code ONLY, never the PIN (Figma Spec 3.11)
      await navigator.clipboard.writeText(caseCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard may be restricted; fail silently
    }
  };

  return (
    <div className="stack-16">
      <div className="case-code-card">
        <div className="stack-8">
          <span className="text-label" style={{ color: 'var(--color-primary-700)' }}>
            {t('confirmation.caseCodeLabel')}
          </span>
          <div className="case-code-mono" data-testid="case-code-value">
            {caseCode}
          </div>
          <div>
            <Button
              variant="secondary"
              size="md"
              icon={copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              onClick={handleCopyCode}
            >
              {copied ? t('confirmation.copied') : t('confirmation.copyCode')}
            </Button>
          </div>
        </div>

        <div
          className="row-between"
          style={{ paddingTop: 'var(--space-12)', borderTop: '1px solid var(--color-primary-100)' }}
        >
          <div className="stack-8" style={{ gap: 2 }}>
            <span className="text-label" style={{ color: 'var(--color-neutral-700)' }}>
              {t('confirmation.pinLabel')}
            </span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: '0.16em',
              }}
            >
              {showPin ? pin : '••••••'}
            </span>
          </div>
          <Button
            variant="tertiary"
            size="md"
            icon={showPin ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            onClick={() => setShowPin((v) => !v)}
          >
            {showPin ? t('pin.hidePin') : t('pin.showPin')}
          </Button>
        </div>
      </div>

      <WarningBanner>{t('confirmation.keepWarning')}</WarningBanner>
    </div>
  );
}
