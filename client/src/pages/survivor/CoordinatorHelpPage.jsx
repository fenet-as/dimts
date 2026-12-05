import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { InfoBanner, ErrorBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function CoordinatorHelpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { updateIntake } = useAppState();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleConfirm = async () => {
    setSubmitting(true);
    setError('');
    try {
      await apiClient.requestCoordinatorHelp();
      updateIntake({ coordinatorRequested: true });
      navigate('/intake/confirmation');
    } catch {
      setError(t('error.generic'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SurvivorLayout
      showBack
      onBack={() => navigate('/intake/matches')}
      stickyFooter={
        <>
          <Button variant="primary" size="lg" fullWidth loading={submitting} onClick={handleConfirm}>
            {t('coordinatorHelp.confirmAsk')}
          </Button>
          <Button variant="tertiary" size="lg" fullWidth onClick={() => navigate('/intake/matches')}>
            {t('common.goBack')}
          </Button>
        </>
      }
    >
      <div className="stack-12">
        <h1 className="text-h1">{t('coordinatorHelp.title')}</h1>
        <p className="text-body-l" style={{ color: 'var(--color-neutral-700)' }}>
          {t('coordinatorHelp.body')}
        </p>
      </div>

      {error ? <ErrorBanner onRetry={handleConfirm}>{error}</ErrorBanner> : null}

      <InfoBanner>{t('consent.lead')}</InfoBanner>
    </SurvivorLayout>
  );
}
