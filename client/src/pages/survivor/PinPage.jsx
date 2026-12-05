import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { ProgressDots } from '../../components/ProgressDots';
import { PinInput } from '../../components/PinInput';
import { InfoBanner, ErrorBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient, getErrorMessage } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

function generateRandomPin() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function PinPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { intake, updateIntake, demoMode } = useAppState();
  const [pin, setPin] = useState(intake.pin || '');
  const [confirmPin, setConfirmPin] = useState(intake.pin || '');
  const [revealed, setRevealed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const applyPinValue = (val) => {
    setPin(val);
    setConfirmPin(val);
    setRevealed(true);
    setErrorMsg('');
  };

  const handleGenerate = () => applyPinValue(generateRandomPin());
  const handleFillDemoPin = () => applyPinValue('123456');

  const handleSubmit = async () => {
    setErrorMsg('');
    if (pin.length !== 6) {
      setErrorMsg(t('pin.errorLength'));
      return;
    }
    if (pin !== confirmPin) {
      setErrorMsg(t('pin.errorMismatch'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.createReport({
        categoryId: intake.categoryId,
        description: intake.description,
        images: intake.images || [],
        areaId: intake.areaId,
        services: intake.services,
        language: i18n.language === 'en' ? 'en' : 'am',
        pin,
      });
      updateIntake({
        pin,
        caseCode: res.caseCode,
        survivorToken: res.token,
        matches: res.matches,
        needsCoordinator: res.needsCoordinator,
        selectedOrgs: [],
      });
      navigate('/intake/matches');
    } catch (err) {
      setErrorMsg(getErrorMessage(err, t));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SurvivorLayout
      showBack
      onBack={() => navigate('/intake/review')}
      stickyFooter={
        <Button
          variant="primary"
          size="lg"
          fullWidth
          loading={submitting}
          onClick={handleSubmit}
        >
          {t('common.continue')}
        </Button>
      }
    >
      <ProgressDots current={5} total={5} />

      <div className="stack-8">
        <h1 className="text-h1">{t('pin.title')}</h1>
        <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
          {t('pin.body')}
        </p>
      </div>

      {errorMsg ? <ErrorBanner>{errorMsg}</ErrorBanner> : null}

      <div className="stack-16">
        <PinInput
          idPrefix="create-pin"
          label={t('pin.pinLabel')}
          value={pin}
          revealed={revealed}
          onToggleReveal={() => setRevealed((v) => !v)}
          onChange={(v) => {
            setPin(v);
            setErrorMsg('');
          }}
        />

        <PinInput
          idPrefix="confirm-pin"
          label={t('pin.confirmLabel')}
          value={confirmPin}
          revealed={revealed}
          onChange={(v) => {
            setConfirmPin(v);
            setErrorMsg('');
          }}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Button variant="tertiary" size="md" onClick={handleGenerate}>
            {t('pin.generate')}
          </Button>
          {demoMode ? (
            <Button variant="secondary" size="md" onClick={handleFillDemoPin}>
              {t('demo.fillDemoPin')}
            </Button>
          ) : null}
        </div>
      </div>

      <InfoBanner>{t('pin.warning')}</InfoBanner>
    </SurvivorLayout>
  );
}
