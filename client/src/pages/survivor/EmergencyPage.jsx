import { Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';

export function EmergencyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const lines = [
    {
      title: t('emergency.policeTitle'),
      desc: t('emergency.policeDesc'),
      number: '991',
      href: 'tel:991',
    },
    {
      title: t('emergency.helplineTitle'),
      desc: t('emergency.helplineDesc'),
      number: '7711',
      href: 'tel:7711',
    },
    {
      title: t('emergency.ewlaTitle'),
      desc: t('emergency.ewlaDesc'),
      number: '+251 11 550 8394',
      href: 'tel:+251115508394',
    },
  ];

  return (
    <SurvivorLayout showBack onBack={() => navigate(-1)} showEmergencyStrip={false}>
      <div className="stack-8">
        <h1 className="text-h1">{t('emergency.title')}</h1>
        <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
          {t('emergency.subtitle')}
        </p>
      </div>

      <div className="stack-12">
        {lines.map((line) => (
          <a
            key={line.number}
            href={line.href}
            style={{
              minHeight: 64,
              padding: 'var(--space-16)',
              borderRadius: 'var(--radius-12)',
              border: '2px solid var(--color-error-700)',
              backgroundColor: 'var(--color-error-50)',
              color: 'var(--color-neutral-900)',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-12)',
            }}
          >
            <div className="stack-8" style={{ gap: 2 }}>
              <span className="text-h3">{line.title}</span>
              <span className="text-caption">{line.desc}</span>
            </div>
            <div
              className="row-8"
              style={{ color: 'var(--color-error-700)', fontWeight: 700, fontSize: 18, flexShrink: 0 }}
            >
              <Phone size={20} aria-hidden="true" />
              <span>{line.number}</span>
            </div>
          </a>
        ))}
      </div>

      <div className="panel-card stack-8" style={{ padding: 'var(--space-16)' }}>
        <p className="text-body">• {t('emergency.guidance1')}</p>
        <p className="text-body">• {t('emergency.guidance2')}</p>
        <p className="text-body">• {t('emergency.guidance3')}</p>
      </div>
    </SurvivorLayout>
  );
}
