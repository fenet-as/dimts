import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { ProgressDots } from '../../components/ProgressDots';
import { PrivacyNote, ErrorBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function AreaPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEditing = searchParams.get('edit') === '1';
  const { intake, updateIntake, demoMode } = useAppState();
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const isAm = i18n.language === 'am';

  useEffect(() => {
    let active = true;
    apiClient
      .getMeta()
      .then((meta) => {
        if (active) {
          setAreas(meta.areas);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const regions = areas.filter((a) => a.parent_id === null);
  const subcities = areas.filter((a) => String(a.parent_id) === String(intake.regionId));

  const fillDemoArea = (subcityName) => {
    const targetSub = areas.find((a) => a.parent_id !== null && a.name === subcityName);
    if (!targetSub) return;
    setError(false);
    updateIntake({ regionId: String(targetSub.parent_id), areaId: String(targetSub.id) });
  };

  const handleRegionChange = (regionId) => {
    setError(false);
    updateIntake({ regionId, areaId: '' });
  };

  const handleAreaChange = (areaId) => {
    setError(false);
    updateIntake({ areaId });
  };

  const handleContinue = () => {
    if (!intake.regionId || !intake.areaId) {
      setError(true);
      return;
    }
    navigate(isEditing ? '/intake/review' : '/intake/details');
  };

  return (
    <SurvivorLayout
      showBack
      onBack={() => navigate(isEditing ? '/intake/review' : '/intake/support')}
      stickyFooter={
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={!intake.regionId || !intake.areaId}
          onClick={handleContinue}
        >
          {t('common.continue')}
        </Button>
      }
    >
      <ProgressDots current={2} total={5} />

      <div className="stack-8">
        <h1 className="text-h1">{t('area.title')}</h1>
        <p className="text-caption">{t('area.helper')}</p>
      </div>

      {error ? <ErrorBanner>{t('area.errorMissing')}</ErrorBanner> : null}

      {loading ? (
        <p className="text-body">{t('common.loading')}</p>
      ) : (
        <div className="stack-16">
          <div className="field-group">
            <label htmlFor="region-select" className="field-label">
              {t('area.regionLabel')}
            </label>
            <select
              id="region-select"
              className="field-select"
              value={intake.regionId}
              onChange={(e) => handleRegionChange(e.target.value)}
            >
              <option value="">{t('area.regionPlaceholder')}</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {isAm && r.name_am ? r.name_am : r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="area-select" className="field-label">
              {t('area.subcityLabel')}
            </label>
            <select
              id="area-select"
              className="field-select"
              value={intake.areaId}
              disabled={!intake.regionId}
              onChange={(e) => handleAreaChange(e.target.value)}
            >
              <option value="">{t('area.subcityPlaceholder')}</option>
              {subcities.map((s) => (
                <option key={s.id} value={s.id}>
                  {isAm && s.name_am ? s.name_am : s.name}
                </option>
              ))}
            </select>
          </div>

          {demoMode ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Button type="button" variant="secondary" size="sm" onClick={() => fillDemoArea('Bole')}>
                {t('demo.fillMatchedArea')}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => fillDemoArea('Akaky Kaliti')}
              >
                {t('demo.fillFallbackArea')}
              </Button>
            </div>
          ) : null}
        </div>
      )}

      <PrivacyNote>{t('area.privacy')}</PrivacyNote>
    </SurvivorLayout>
  );
}
