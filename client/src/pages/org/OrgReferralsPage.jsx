import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StaffLayout } from '../../components/StaffLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { InfoBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

const FILTERS = [
  { key: 'all', labelKey: 'staff.org.filterAll' },
  { key: 'sent', labelKey: 'staff.org.filterNew' },
  { key: 'accepted', labelKey: 'staff.org.filterAccepted' },
  { key: 'in_progress', labelKey: 'staff.org.filterInProgress' },
  { key: 'resolved', labelKey: 'staff.org.filterResolved' },
];

export function OrgReferralsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { staffUser } = useAppState();
  const isAm = i18n.language === 'am';

  const [referrals, setReferrals] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!staffUser || staffUser.role !== 'org_staff') {
      navigate('/staff/login', { replace: true });
      return;
    }
    apiClient
      .getOrgReferrals()
      .then(setReferrals)
      .finally(() => setLoading(false));
  }, [staffUser, navigate]);

  const filtered =
    filter === 'all' ? referrals : referrals.filter((r) => r.status === filter);

  const totalCount = referrals.length;
  const acceptedCount = referrals.filter(
    (r) => r.status === 'accepted' || r.status === 'in_progress' || r.status === 'resolved'
  ).length;
  const pendingCount = referrals.filter(
    (r) => r.status === 'sent' || r.status === 'clarification_requested'
  ).length;

  return (
    <StaffLayout title={t('staff.org.referralsTitle')}>
      <InfoBanner>{t('staff.org.consentNotice')}</InfoBanner>

      <div className="org-stats-grid">
        <div className="org-stat-card lavender">
          <span className="org-stat-value">{totalCount}</span>
          <span className="text-label" style={{ color: 'var(--color-primary-700)' }}>
            {t('staff.org.statTotal')}
          </span>
        </div>
        <div className="org-stat-card success">
          <span className="org-stat-value">{acceptedCount}</span>
          <span className="text-label" style={{ color: 'var(--color-success-700)' }}>
            {t('staff.org.statAccepted')}
          </span>
        </div>
        <div className="org-stat-card warning">
          <span className="org-stat-value">{pendingCount}</span>
          <span className="text-label" style={{ color: 'var(--color-accent-700)' }}>
            {t('staff.org.statPending')}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className={`filter-chip ${filter === f.key ? 'active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {t(f.labelKey)}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-body">{t('common.loading')}</p>
      ) : filtered.length === 0 ? (
        <div className="panel-card">
          <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
            {t('staff.org.empty')}
          </p>
        </div>
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('staff.org.colReceived')}</th>
                <th>{t('staff.org.colService')}</th>
                <th>{t('staff.org.colArea')}</th>
                <th>{t('staff.org.colStatus')}</th>
                <th>{t('staff.org.colAction')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ref) => (
                <tr key={ref.id}>
                  <td>{new Date(ref.createdAt).toLocaleDateString()}</td>
                  <td>{t(`help.${ref.service}`)}</td>
                  <td>
                    {ref.area
                      ? isAm && ref.area.name_am
                        ? ref.area.name_am
                        : ref.area.name
                      : t('common.notShared')}
                  </td>
                  <td>
                    <StatusBadge status={ref.status} />
                  </td>
                  <td>
                    <Link to={`/org/referrals/${ref.id}`}>
                      <Button variant="secondary" size="md">
                        {t('staff.org.viewDetail')}
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </StaffLayout>
  );
}
