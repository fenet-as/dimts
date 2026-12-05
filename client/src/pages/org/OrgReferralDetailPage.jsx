import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StaffLayout } from '../../components/StaffLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { InfoBanner, ErrorBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function OrgReferralDetailPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { staffUser } = useAppState();
  const isAm = i18n.language === 'am';

  const [detail, setDetail] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadDetail = useCallback(async () => {
    try {
      const data = await apiClient.getOrgReferralDetail(id);
      setDetail(data);
      setError('');
    } catch {
      setError(t('error.generic'));
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    if (!staffUser || staffUser.role !== 'org_staff') {
      navigate('/staff/login', { replace: true });
      return;
    }
    let active = true;
    apiClient
      .getOrgReferralDetail(id)
      .then((data) => {
        if (active) {
          setDetail(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError(t('error.generic'));
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [staffUser, navigate, id, t]);

  const handleAction = async (action) => {
    setSaving(true);
    try {
      await apiClient.actOnOrgReferral(id, { action, note });
      setNote('');
      await loadDetail();
    } catch {
      setError(t('error.generic'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (status) => {
    setSaving(true);
    try {
      await apiClient.updateOrgReferralStatus(id, { status, note });
      setNote('');
      await loadDetail();
    } catch {
      setError(t('error.generic'));
    } finally {
      setSaving(false);
    }
  };

  const renderField = (label, value) => (
    <div
      className="row-between"
      style={{ padding: 'var(--space-12) 0', borderBottom: '1px solid var(--color-neutral-300)', alignItems: 'flex-start' }}
    >
      <span className="text-label" style={{ color: 'var(--color-neutral-700)', minWidth: 160 }}>
        {label}
      </span>
      <span
        className="text-body"
        style={{
          color: value ? 'var(--color-neutral-900)' : 'var(--color-neutral-500)',
          fontStyle: value ? 'normal' : 'italic',
          textAlign: 'right',
        }}
      >
        {value || t('common.notShared')}
      </span>
    </div>
  );

  return (
    <StaffLayout title={t('staff.org.navReferrals')}>
      <div>
        <Link to="/org/referrals" className="text-label">
          ← {t('staff.org.referralsTitle')}
        </Link>
      </div>

      <InfoBanner>{t('staff.org.consentNotice')}</InfoBanner>

      {error ? <ErrorBanner onRetry={loadDetail}>{error}</ErrorBanner> : null}

      {loading ? (
        <p className="text-body">{t('common.loading')}</p>
      ) : detail ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'var(--space-24)',
            alignItems: 'start',
          }}
        >
          <section className="panel-card stack-12">
            <div className="row-between">
              <h2 className="text-h2">{t(`help.${detail.service}`)}</h2>
              <StatusBadge status={detail.status} />
            </div>

            <div>
              {renderField(t('staff.org.fieldService'), t(`help.${detail.service}`))}
              {renderField(
                t('staff.org.fieldArea'),
                detail.area ? (isAm && detail.area.name_am ? detail.area.name_am : detail.area.name) : null
              )}
              {renderField(
                t('staff.org.fieldCategory'),
                detail.category
                  ? isAm && detail.category.label_am
                    ? detail.category.label_am
                    : detail.category.label_en
                  : null
              )}
              {renderField(t('staff.org.fieldDescription'), detail.description)}
              {renderField(
                t('staff.org.fieldImages'),
                detail.images && detail.images.length > 0 ? (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 'var(--space-8)',
                      justifyContent: 'flex-end',
                    }}
                  >
                    {detail.images.map((img) => (
                      <img
                        key={img.id}
                        src={img.dataUrl}
                        alt={img.name}
                        style={{
                          width: 96,
                          height: 96,
                          objectFit: 'cover',
                          borderRadius: 'var(--radius-8)',
                          border: '1px solid var(--color-neutral-300)',
                        }}
                      />
                    ))}
                  </div>
                ) : null
              )}
              {renderField(
                t('staff.org.fieldContact'),
                detail.contactValue ? `${detail.contactMethod}: ${detail.contactValue}` : null
              )}
            </div>
          </section>

          <aside className="panel-card stack-16">
            <h2 className="text-h3">{t('staff.org.colAction')}</h2>

            <div className="field-group">
              <label htmlFor="org-note" className="field-label">
                {t('staff.org.noteLabel')}
              </label>
              <textarea
                id="org-note"
                className="field-textarea"
                style={{ minHeight: 80 }}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            {detail.status === 'sent' || detail.status === 'clarification_requested' ? (
              <div className="stack-8">
                <Button variant="primary" size="md" fullWidth loading={saving} onClick={() => handleAction('accept')}>
                  {t('staff.org.accept')}
                </Button>
                <Button variant="secondary" size="md" fullWidth loading={saving} onClick={() => handleAction('clarify')}>
                  {t('staff.org.clarify')}
                </Button>
                <Button variant="destructive" size="md" fullWidth loading={saving} onClick={() => handleAction('reject')}>
                  {t('staff.org.decline')}
                </Button>
              </div>
            ) : detail.status === 'accepted' ? (
              <div className="stack-8">
                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  loading={saving}
                  onClick={() => handleStatusUpdate('in_progress')}
                >
                  {t('staff.org.markInProgress')}
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  loading={saving}
                  onClick={() => handleStatusUpdate('resolved')}
                >
                  {t('staff.org.markResolved')}
                </Button>
              </div>
            ) : detail.status === 'in_progress' ? (
              <Button
                variant="primary"
                size="md"
                fullWidth
                loading={saving}
                onClick={() => handleStatusUpdate('resolved')}
              >
                {t('staff.org.markResolved')}
              </Button>
            ) : null}

            <div className="stack-8" style={{ paddingTop: 'var(--space-12)', borderTop: '1px solid var(--color-neutral-300)' }}>
              <h3 className="text-label">{t('staff.org.timeline')}</h3>
              {detail.events.map((ev) => (
                <div key={ev.id} className="text-caption" style={{ padding: '4px 0' }}>
                  <strong>{t(`status.${ev.toStatus}`, ev.toStatus)}</strong> ·{' '}
                  {new Date(ev.createdAt).toLocaleString()}
                  {ev.note ? <div>{ev.note}</div> : null}
                </div>
              ))}
            </div>
          </aside>
        </div>
      ) : null}
    </StaffLayout>
  );
}
