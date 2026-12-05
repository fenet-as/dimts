import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SurvivorLayout } from '../../components/SurvivorLayout';
import { ServiceIcon } from '../../components/ServiceIcon';
import { ToggleRow } from '../../components/ToggleRow';
import { PrivacyNote, ErrorBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient, getErrorMessage } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

function buildInitialConsents(selectedOrgs, intake) {
  const map = {};
  for (const item of selectedOrgs) {
    const key = `${item.organization.id}:${item.service}`;
    map[key] = {
      area: true, // Least sharing by default: only area + requested service
      category: false,
      description: false,
      images: false,
      contact: false,
      contactMethod: intake.contactMethod || 'phone',
      contactValue: intake.contactValue || '',
    };
  }
  return map;
}

export function ConsentPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { intake, updateIntake } = useAppState();
  const isAm = i18n.language === 'am';

  const selectedOrgs = intake.selectedOrgs || [];
  const [consents, setConsents] = useState(() => buildInitialConsents(selectedOrgs, intake));
  const [expandedKey, setExpandedKey] = useState(() =>
    selectedOrgs[0] ? `${selectedOrgs[0].organization.id}:${selectedOrgs[0].service}` : ''
  );
  const [understood, setUnderstood] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (selectedOrgs.length === 0) {
    return (
      <SurvivorLayout
        showBack
        onBack={() => navigate('/intake/matches')}
        stickyFooter={
          <Button variant="primary" size="lg" fullWidth onClick={() => navigate('/intake/matches')}>
            {t('common.goBack')}
          </Button>
        }
      >
        <h1 className="text-h1">{t('consent.title')}</h1>
        <p className="text-body">{t('matches.subtitle')}</p>
      </SurvivorLayout>
    );
  }

  const updateOrgConsent = (key, patch) => {
    setConsents((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const imageCount = (intake.images || []).length;

  const summarize = (c, service) => {
    const parts = [];
    if (c.area) parts.push(t('consent.shareArea'));
    if (c.category) parts.push(t('consent.shareCategory'));
    if (c.description) parts.push(t('consent.shareDescription'));
    if (c.images) parts.push(t('consent.shareImages', { count: imageCount }));
    if (c.contact) parts.push(t('consent.shareContact'));
    if (parts.length === 0) {
      return `${t('consent.summaryPrefix')} ${t('consent.summaryNothing', {
        service: t(`help.${service}`),
      })}`;
    }
    return `${t('consent.summaryPrefix')} ${parts.join(', ')}`;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const payload = selectedOrgs.map((item) => {
        const key = `${item.organization.id}:${item.service}`;
        return {
          organizationId: item.organization.id,
          service: item.service,
          consent: consents[key],
        };
      });
      await apiClient.createReferrals(payload);
      updateIntake({
        createdReferralsSummary: selectedOrgs.map((item) => ({
          organizationName:
            isAm && item.organization.name_am ? item.organization.name_am : item.organization.name,
          service: item.service,
          status: 'sent',
        })),
      });
      navigate('/intake/confirmation');
    } catch (err) {
      setError(getErrorMessage(err, t));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SurvivorLayout
      wide
      showBack
      onBack={() => navigate('/intake/matches')}
      stickyFooter={
        <>
          <button
            type="button"
            role="checkbox"
            aria-checked={understood}
            onClick={() => setUnderstood((v) => !v)}
            style={{
              minHeight: 48,
              padding: 'var(--space-8) var(--space-4)',
              border: 'none',
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-12)',
              textAlign: 'left',
            }}
          >
            <span className={`checkbox-square ${understood ? 'checked' : ''}`} aria-hidden="true">
              {understood ? <Check size={16} strokeWidth={3} /> : null}
            </span>
            <span className="text-body" style={{ fontWeight: 600 }}>
              {t('consent.understandCheck')}
            </span>
          </button>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!understood}
            loading={submitting}
            onClick={handleSubmit}
          >
            {t('consent.agreeAndSend')}
          </Button>
          <Button variant="tertiary" size="lg" fullWidth onClick={() => navigate('/intake/matches')}>
            {t('common.goBack')}
          </Button>
        </>
      }
    >
      <div className="stack-8">
        <h1 className="text-h1">{t('consent.title')}</h1>
        <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
          {t('consent.lead')}
        </p>
      </div>

      {error ? <ErrorBanner onRetry={handleSubmit}>{error}</ErrorBanner> : null}

      <div className="split-main-aside">
        <div className="stack-16">
          {selectedOrgs.map((item) => {
          const key = `${item.organization.id}:${item.service}`;
          const c = consents[key];
          const isOpen = expandedKey === key;
          const orgName =
            isAm && item.organization.name_am ? item.organization.name_am : item.organization.name;

          return (
            <section
              key={key}
              style={{
                border: '1px solid var(--color-neutral-300)',
                borderRadius: 'var(--radius-12)',
                backgroundColor: 'var(--color-white)',
                overflow: 'hidden',
              }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setExpandedKey(isOpen ? '' : key)}
                style={{
                  width: '100%',
                  padding: 'var(--space-16)',
                  border: 'none',
                  backgroundColor: isOpen ? 'var(--color-primary-50)' : 'var(--color-white)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--space-12)',
                  textAlign: 'left',
                }}
              >
                <div className="stack-8" style={{ gap: 6, minWidth: 0 }}>
                  <span className="service-pill" style={{ alignSelf: 'flex-start' }}>
                    <ServiceIcon service={item.service} size={14} />
                    <span>{t(`help.${item.service}`)}</span>
                  </span>
                  <span className="text-h3">{orgName}</span>
                  {!isOpen ? (
                    <span className="text-caption">{summarize(c, item.service)}</span>
                  ) : null}
                </div>
                {isOpen ? <ChevronUp size={20} aria-hidden="true" /> : <ChevronDown size={20} aria-hidden="true" />}
              </button>

              {isOpen ? (
                <div className="stack-12" style={{ padding: 'var(--space-16)' }}>
                  <ToggleRow
                    label={t('consent.shareArea')}
                    checked={c.area}
                    onChange={(val) => updateOrgConsent(key, { area: val })}
                  />
                  <ToggleRow
                    label={t('consent.shareCategory')}
                    disabled={!intake.categoryId}
                    checked={c.category}
                    onChange={(val) => updateOrgConsent(key, { category: val })}
                  />
                  <ToggleRow
                    label={t('consent.shareDescription')}
                    disabled={!intake.description}
                    checked={c.description}
                    onChange={(val) => updateOrgConsent(key, { description: val })}
                  />
                  <ToggleRow
                    label={t('consent.shareImages', { count: imageCount })}
                    disabled={imageCount === 0}
                    checked={c.images}
                    onChange={(val) => updateOrgConsent(key, { images: val })}
                  />
                  <ToggleRow
                    label={t('consent.shareContact')}
                    sublabel={t('consent.shareContactHint')}
                    checked={c.contact}
                    onChange={(val) => updateOrgConsent(key, { contact: val })}
                  />

                  {c.contact ? (
                    <div
                      className="stack-12"
                      style={{
                        padding: 'var(--space-12)',
                        backgroundColor: 'var(--color-neutral-50)',
                        borderRadius: 'var(--radius-8)',
                      }}
                    >
                      <div className="field-group">
                        <label htmlFor={`method-${key}`} className="field-label">
                          {t('consent.contactMethod')}
                        </label>
                        <select
                          id={`method-${key}`}
                          className="field-select"
                          value={c.contactMethod}
                          onChange={(e) => updateOrgConsent(key, { contactMethod: e.target.value })}
                        >
                          <option value="phone">{t('consent.methodPhone')}</option>
                          <option value="sms">{t('consent.methodSms')}</option>
                          <option value="callback">{t('consent.methodSafeWord')}</option>
                        </select>
                      </div>

                      <div className="field-group">
                        <label htmlFor={`value-${key}`} className="field-label">
                          {t('consent.contactValue')}
                        </label>
                        <input
                          id={`value-${key}`}
                          type="text"
                          className="field-input"
                          placeholder={t('consent.contactPlaceholder')}
                          value={c.contactValue}
                          onChange={(e) => updateOrgConsent(key, { contactValue: e.target.value })}
                        />
                      </div>
                    </div>
                  ) : null}

                  <p
                    className="text-caption"
                    style={{
                      paddingTop: 'var(--space-8)',
                      borderTop: '1px solid var(--color-neutral-300)',
                      fontWeight: 500,
                      color: 'var(--color-neutral-900)',
                    }}
                  >
                    {summarize(c, item.service)}
                  </p>
                </div>
              ) : null}
            </section>
          );
        })}

          <PrivacyNote>{t('consent.privacy')}</PrivacyNote>
        </div>

        <aside className="consent-aside-card">
          <span className="consent-shield-badge">
            <ShieldCheck size={30} aria-hidden="true" />
          </span>
          <h2 className="text-h3">{t('consent.title')}</h2>
          <p className="text-caption">{t('consent.lead')}</p>
        </aside>
      </div>
    </SurvivorLayout>
  );
}
