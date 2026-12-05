import { Check, Clock, MapPin, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ServiceIcon } from './ServiceIcon';

export function OrgCard({ organization, service, selected = false, onToggle }) {
  const { t, i18n } = useTranslation();
  const isAm = i18n.language === 'am';

  const name = isAm && organization.name_am ? organization.name_am : organization.name;
  const desc = isAm && organization.description_am ? organization.description_am : organization.description;

  return (
    <article className={`org-card ${selected ? 'selected' : ''}`}>
      <div className="row-between">
        <span className="service-pill">
          <ServiceIcon service={service} size={16} />
          <span>{t(`help.${service}`)}</span>
        </span>
        {organization.address_hint ? (
          <span className="text-caption row-8">
            <MapPin size={14} aria-hidden="true" />
            <span>{organization.address_hint}</span>
          </span>
        ) : null}
      </div>

      <div className="stack-8">
        <h3 className="text-h3">{name}</h3>
        {desc ? <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>{desc}</p> : null}
      </div>

      <div className="stack-8 text-caption">
        {organization.contact_phone ? (
          <div className="row-8">
            <Phone size={15} aria-hidden="true" />
            <a href={`tel:${organization.contact_phone.replace(/\s+/g, '')}`}>
              {organization.contact_phone}
            </a>
          </div>
        ) : null}
        {organization.hours ? (
          <div className="row-8">
            <Clock size={15} aria-hidden="true" />
            <span>
              {t('matches.hours')}: {organization.hours}
            </span>
          </div>
        ) : null}
      </div>

      <button
        type="button"
        role="checkbox"
        aria-checked={selected}
        className="org-checkbox-row"
        style={{ background: 'transparent', borderLeft: 0, borderRight: 0, borderBottom: 0, textAlign: 'left' }}
        onClick={onToggle}
      >
        <span className={`checkbox-square ${selected ? 'checked' : ''}`} aria-hidden="true">
          {selected ? <Check size={16} strokeWidth={3} /> : null}
        </span>
        <span className="text-label" style={{ fontWeight: 600 }}>
          {t('matches.askContact')}
        </span>
      </button>
    </article>
  );
}
