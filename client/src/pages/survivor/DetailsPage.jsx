import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { ProgressDots } from '../../components/ProgressDots';
import { ChoiceCard } from '../../components/ChoiceCard';
import { PrivacyNote } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function DetailsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { intake, updateIntake } = useAppState();
  const [categories, setCategories] = useState([]);
  const isAm = i18n.language === 'am';

  useEffect(() => {
    let active = true;
    apiClient.getMeta().then((meta) => {
      if (active) setCategories(meta.categories);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSkip = () => {
    updateIntake({ categoryId: null, description: '' });
    navigate('/intake/pin');
  };

  return (
    <SurvivorLayout
      showBack
      onBack={() => navigate('/intake/area')}
      stickyFooter={
        <>
          <Button variant="primary" size="lg" fullWidth onClick={() => navigate('/intake/pin')}>
            {t('common.continue')}
          </Button>
          <Button variant="tertiary" size="lg" fullWidth onClick={handleSkip}>
            {t('common.skip')}
          </Button>
        </>
      }
    >
      <ProgressDots current={3} total={4} />

      <div className="stack-8">
        <h1 className="text-h1">{t('details.title')}</h1>
        <p className="text-caption">{t('details.helper')}</p>
      </div>

      <div className="stack-12">
        <span className="field-label">{t('details.categoryLabel')}</span>
        <div className="stack-8" role="radiogroup" aria-label={t('details.categoryLabel')}>
          {categories.map((cat) => (
            <ChoiceCard
              key={cat.id}
              selectionType="single"
              title={isAm && cat.label_am ? cat.label_am : cat.label_en}
              selected={intake.categoryId === cat.id}
              onToggle={() =>
                updateIntake({ categoryId: intake.categoryId === cat.id ? null : cat.id })
              }
            />
          ))}
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="optional-notes" className="field-label">
          {t('details.notesLabel')}
        </label>
        <textarea
          id="optional-notes"
          className="field-textarea"
          maxLength={2000}
          placeholder={t('details.notesPlaceholder')}
          value={intake.description}
          onChange={(e) => updateIntake({ description: e.target.value })}
        />
        <div className="text-caption" style={{ textAlign: 'right' }}>
          {t('details.counter', { count: intake.description.length })}
        </div>
      </div>

      <PrivacyNote>{t('details.privacy')}</PrivacyNote>
    </SurvivorLayout>
  );
}
