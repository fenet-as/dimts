import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StaffLayout } from '../../components/StaffLayout';
import { WarningBanner, InfoBanner, ErrorBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient, getErrorMessage } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function CoordinatorQueuePage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { staffUser } = useAppState();
  const isAm = i18n.language === 'am';

  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [serviceFilter, setServiceFilter] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [toast, setToast] = useState('');

  const loadQueue = useCallback(() => {
    setLoading(true);
    setError('');
    apiClient
      .getCoordinatorQueue()
      .then((rows) => {
        setQueue(rows);
      })
      .catch((err) => {
        setError(getErrorMessage(err, t));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [t]);

  useEffect(() => {
    if (!staffUser || staffUser.role !== 'coordinator') {
      navigate('/staff/login', { replace: true });
      return;
    }
    let active = true;
    apiClient
      .getCoordinatorQueue()
      .then((rows) => {
        if (active) setQueue(rows);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, t));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [staffUser, navigate, t]);

  const openItem = async (item) => {
    setSelectedItem(item);
    setToast('');
    const defaultSvc = item.services.find((s) => s !== 'unsure') || '';
    setServiceFilter(defaultSvc);
    const list = await apiClient.getCoordinatorCandidates(item.id, defaultSvc);
    setCandidates(list);
  };

  const handleFilterChange = async (svc) => {
    setServiceFilter(svc);
    if (selectedItem) {
      const list = await apiClient.getCoordinatorCandidates(selectedItem.id, svc);
      setCandidates(list);
    }
  };

  const handlePropose = async (orgId, service) => {
    if (!selectedItem) return;
    await apiClient.proposeCoordinatorReferral(selectedItem.id, {
      organizationId: orgId,
      service,
    });
    setToast(t('staff.coordinator.proposedToast'));
  };

  return (
    <StaffLayout title={t('staff.coordinator.queueTitle')}>
      <WarningBanner>{t('staff.coordinator.auditBanner')}</WarningBanner>

      {error ? <ErrorBanner onRetry={loadQueue}>{error}</ErrorBanner> : null}
      {toast ? <InfoBanner>{toast}</InfoBanner> : null}

      {loading ? (
        <p className="text-body">{t('common.loading')}</p>
      ) : queue.length === 0 ? (
        <div className="panel-card">
          <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
            {t('staff.coordinator.emptyQueue')}
          </p>
        </div>
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('staff.coordinator.colAge')}</th>
                <th>{t('staff.coordinator.colArea')}</th>
                <th>{t('staff.coordinator.colServices')}</th>
                <th>{t('staff.coordinator.colReason')}</th>
                <th>{t('staff.coordinator.colState')}</th>
                <th>{t('staff.org.colAction')}</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((item) => (
                <tr key={item.id}>
                  <td>{new Date(item.createdAt).toLocaleTimeString()}</td>
                  <td>
                    {item.area ? (isAm && item.area.name_am ? item.area.name_am : item.area.name) : '-'}
                  </td>
                  <td>{item.services.map((s) => t(`help.${s}`)).join(', ')}</td>
                  <td>{item.reason}</td>
                  <td>{item.state}</td>
                  <td>
                    <Button variant="secondary" size="md" onClick={() => openItem(item)}>
                      {t('staff.coordinator.openCase')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedItem ? (
        <section className="panel-card stack-16">
          <div className="row-between">
            <h2 className="text-h2">{t('staff.coordinator.caseTitle')}</h2>
            <span className="text-caption">{selectedItem.reason}</span>
          </div>

          <div className="row-12" style={{ flexWrap: 'wrap' }}>
            <span className="text-label">{t('staff.coordinator.findOrgs')}:</span>
            {['', 'medical', 'legal', 'psychological', 'shelter', 'protection'].map((svc) => (
              <button
                key={svc || 'all'}
                type="button"
                className={`filter-chip ${serviceFilter === svc ? 'active' : ''}`}
                onClick={() => handleFilterChange(svc)}
              >
                {svc ? t(`help.${svc}`) : t('staff.org.filterAll')}
              </button>
            ))}
          </div>

          <div className="stack-12">
            {candidates.map((org) => {
              const targetService = serviceFilter || org.services[0];
              return (
                <div
                  key={org.id}
                  className="row-between"
                  style={{
                    padding: 'var(--space-12)',
                    border: '1px solid var(--color-neutral-300)',
                    borderRadius: 'var(--radius-8)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div className="stack-8" style={{ gap: 2 }}>
                    <span className="text-h3">{isAm && org.name_am ? org.name_am : org.name}</span>
                    <span className="text-caption">
                      {org.services.map((s) => t(`help.${s}`)).join(' · ')} — {org.areaNames.join(', ')}
                    </span>
                  </div>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => handlePropose(org.id, targetService)}
                  >
                    {t('staff.coordinator.propose')} ({t(`help.${targetService}`)})
                  </Button>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </StaffLayout>
  );
}
