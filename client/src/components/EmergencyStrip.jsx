import { Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function EmergencyStrip() {
  const { t } = useTranslation();

  return (
    <div className="emergency-strip" role="region" aria-label={t('emergency.title')}>
      <div className="emergency-strip-links">
        <span>{t('emergency.stripPrefix')}</span>
        <span>{t('emergency.stripCall')}</span>
        <a href="tel:991" className="emergency-tel-link">
          991
        </a>
        <span>{t('emergency.or')}</span>
        <a href="tel:7711" className="emergency-tel-link">
          7711
        </a>
      </div>
      <Link
        to="/emergency"
        className="emergency-more-link"
        aria-label={t('emergency.title')}
        title={t('emergency.title')}
      >
        <Info size={18} strokeWidth={2} aria-hidden="true" />
      </Link>
    </div>
  );
}
