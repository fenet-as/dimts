import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StaffLayout } from '../../components/StaffLayout';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function AdminAuditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { staffUser } = useAppState();
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    if (!staffUser || staffUser.role !== 'admin') {
      navigate('/staff/login', { replace: true });
      return;
    }
    apiClient.getAdminAuditLogs().then(setLogs);
  }, [staffUser, navigate]);

  return (
    <StaffLayout title={t('staff.admin.auditTitle')}>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Actor</th>
              <th>Role</th>
              <th>Action</th>
              <th>Target</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>{new Date(log.createdAt).toLocaleString()}</td>
                <td>{log.actorLabel}</td>
                <td>{log.actorRole}</td>
                <td><code>{log.action}</code></td>
                <td>{log.targetType} ({log.targetId})</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </StaffLayout>
  );
}
