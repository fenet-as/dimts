import { useEffect } from 'react';
import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppState } from '../state/AppStateContext';

export function QuickExit({ showTooltip = false }) {
  const { t } = useTranslation();
  const { triggerQuickExit, quickExitTooltipSeen, setQuickExitTooltipSeen } = useAppState();

  const shouldShowTooltip = showTooltip && !quickExitTooltipSeen;

  useEffect(() => {
    if (!shouldShowTooltip) return undefined;
    const timer = setTimeout(() => setQuickExitTooltipSeen(true), 6000);
    return () => clearTimeout(timer);
  }, [shouldShowTooltip, setQuickExitTooltipSeen]);

  return (
    <div className="quick-exit-wrap">
      <button
        type="button"
        className="btn-quick-exit"
        onClick={triggerQuickExit}
        aria-label={t('nav.quickExit')}
      >
        <LogOut size={18} strokeWidth={2.2} aria-hidden="true" />
        <span>{t('nav.quickExit')}</span>
      </button>

      {shouldShowTooltip && (
        <div
          role="status"
          className="quick-exit-tooltip"
          onClick={() => setQuickExitTooltipSeen(true)}
        >
          {t('nav.quickExitTooltip')}
        </div>
      )}
    </div>
  );
}
