import { LogOut, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppState } from '../state/AppStateContext';

export function SafetyStrip() {
  const { t } = useTranslation();
  const { triggerQuickExit } = useAppState();

  return (
    <div className="safety-strip" role="region" aria-label={t('nav.emergencyInfo')}>
      <div className="safety-strip-inner">
        <div className="safety-strip-calls">
          <span className="safety-strip-prefix">{t('emergency.stripPrefix')}</span>
          <a href="tel:991" className="safety-call-link" aria-label={`${t('emergency.policeTitle')} 991`}>
            <Phone size={14} aria-hidden="true" />
            <span>991</span>
          </a>
          <a href="tel:7711" className="safety-call-link" aria-label={`${t('emergency.helplineTitle')} 7711`}>
            <Phone size={14} aria-hidden="true" />
            <span>7711</span>
          </a>
        </div>

        <button
          type="button"
          className="quick-exit-btn"
          title={t('nav.quickExitTooltip')}
          onClick={triggerQuickExit}
        >
          <LogOut size={15} aria-hidden="true" />
          <span>{t('nav.quickExit')}</span>
        </button>
      </div>
    </div>
  );
}
