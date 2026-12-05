import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StaffLayout } from '../../components/StaffLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { WarningBanner } from '../../components/Banners';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function CoordinatorFollowupsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { staffUser } = useAppState();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!staffUser || staffUser.role !== 'coordinator') {
      navigate('/staff/login', { replace: true });
      return;
    }
    apiClient.getCoordinatorFollowups().then(setItems);
  }, [staffUser, navigate]);

  return (
    <StaffLayout title={t('staff.coordinator.followupTitle')}>
      <WarningBanner>{t('staff.coordinator.auditBanner')}</WarningBanner>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t('staff.org.colReceived')}</th>
              <th>Organization</th>
              <th>{t('staff.org.colService')}</th>
              <th>{t('staff.org.colStatus')}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.id}>
                <td>{new Date(row.createdAt).toLocaleString()}</td>
                <td>{row.organizationName}</td>
                <td>{t(`help.${row.service}`)}</td>
                <td>
                  <StatusBadge status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </StaffLayout>
  );
}
