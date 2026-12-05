import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { ProgressDots } from '../../components/ProgressDots';
import { ChoiceCard } from '../../components/ChoiceCard';
import { ServiceIcon } from '../../components/ServiceIcon';
import { InfoBanner, ErrorBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { useAppState } from '../../state/AppStateContext';

const SUPPORT_OPTIONS = ['medical', 'legal', 'psychological', 'shelter', 'protection', 'unsure'];

export function SupportPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEditing = searchParams.get('edit') === '1';
  const { intake, updateIntake, demoMode } = useAppState();
  const [showError, setShowError] = useState(false);

  const toggleService = (id) => {
    setShowError(false);
    const exists = intake.services.includes(id);
    const next = exists ? intake.services.filter((s) => s !== id) : [...intake.services, id];
    updateIntake({ services: next });
  };

  const handleContinue = () => {
    if (intake.services.length === 0) {
      setShowError(true);
      return;
    }
    navigate(isEditing ? '/intake/review' : '/intake/area');
  };

  return (
    <SurvivorLayout
      showBack
      onBack={() => navigate(isEditing ? '/intake/review' : '/hub')}
      stickyFooter={
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={intake.services.length === 0}
          onClick={handleContinue}
        >
          {t('common.continue')}
        </Button>
      }
    >
      <ProgressDots current={1} total={5} />

      <div className="stack-8">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
          <h1 className="text-h1">{t('support.title')}</h1>
          {demoMode ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setShowError(false);
                updateIntake({ services: ['medical', 'legal'] });
              }}
            >
              {t('demo.fillButton')}
            </Button>
          ) : null}
        </div>
        <p className="text-caption">{t('support.helper')}</p>
      </div>

      {showError ? <ErrorBanner>{t('support.errorNone')}</ErrorBanner> : null}

      {intake.services.includes('unsure') ? (
        <InfoBanner>{t('support.unsureBanner')}</InfoBanner>
      ) : null}

      <div className="support-grid" role="group" aria-label={t('support.title')}>
        {SUPPORT_OPTIONS.map((service) => (
          <ChoiceCard
            key={service}
            layout="tile"
            icon={<ServiceIcon service={service} size={24} />}
            title={t(`help.${service}`)}
            selected={intake.services.includes(service)}
            onToggle={() => toggleService(service)}
          />
        ))}
      </div>
    </SurvivorLayout>
  );
}
