import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { PinInput } from '../../components/PinInput';
import { ErrorBanner, InfoBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function CheckCasePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { updateIntake } = useAppState();
  const [caseCode, setCaseCode] = useState('');
  const [pin, setPin] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await apiClient.survivorLogin({ caseCode, pin });
      updateIntake({ survivorToken: res.token, caseCode: caseCode.trim().toUpperCase(), pin });
      navigate('/case/status');
    } catch (err) {
      if (err?.code === 'LOCKED') {
        setErrorMsg(t('checkCase.errorLocked'));
      } else {
        setErrorMsg(t('checkCase.errorGeneric'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SurvivorLayout
      showBack
      onBack={() => navigate('/hub')}
      stickyFooter={
        <Button
          type="submit"
          form="check-case-form"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          disabled={!caseCode.trim() || pin.length !== 6}
        >
          {t('checkCase.submit')}
        </Button>
      }
    >
      <div className="stack-8">
        <h1 className="text-h1">{t('checkCase.title')}</h1>
        <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
          {t('checkCase.helper')}
        </p>
      </div>

      {errorMsg ? <ErrorBanner>{errorMsg}</ErrorBanner> : null}

      <form id="check-case-form" onSubmit={handleSubmit} className="stack-16">
        <div className="field-group">
          <label htmlFor="case-code-input" className="field-label">
            {t('checkCase.caseCodeLabel')}
          </label>
          <input
            id="case-code-input"
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            className="field-input"
            style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}
            placeholder={t('checkCase.caseCodePlaceholder')}
            value={caseCode}
            onChange={(e) => {
              setCaseCode(e.target.value);
              setErrorMsg('');
            }}
          />
        </div>

        <PinInput
          idPrefix="login-pin"
          label={t('checkCase.pinLabel')}
          value={pin}
          revealed={revealed}
          onToggleReveal={() => setRevealed((v) => !v)}
          onChange={(v) => {
            setPin(v);
            setErrorMsg('');
          }}
        />
      </form>

      <InfoBanner>
        Demo synthetic case: <code>K7M2-X9QD-4T</code> / PIN <code>482916</code>
      </InfoBanner>
    </SurvivorLayout>
  );
}
