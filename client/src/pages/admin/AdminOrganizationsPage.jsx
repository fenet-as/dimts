import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StaffLayout } from '../../components/StaffLayout';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function AdminOrganizationsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { staffUser } = useAppState();
  const isAm = i18n.language === 'am';

  const [orgs, setOrgs] = useState([]);

  const load = useCallback(() => {
    apiClient.getAdminOrganizations().then((list) => setOrgs([...list]));
  }, []);

  useEffect(() => {
    if (!staffUser || staffUser.role !== 'admin') {
      navigate('/staff/login', { replace: true });
      return;
    }
    load();
  }, [staffUser, navigate, load]);

  const handleVerify = async (id, approved) => {
    await apiClient.verifyOrganization(id, approved);
    load();
  };

  return (
    <StaffLayout title={t('staff.admin.pendingTitle')}>
      <div className="stack-12">
        {orgs.map((org) => (
          <div key={org.id} className="panel-card row-between" style={{ flexWrap: 'wrap' }}>
            <div className="stack-8" style={{ gap: 4 }}>
              <div className="row-8">
                <h2 className="text-h3">{isAm && org.name_am ? org.name_am : org.name}</h2>
                <span
                  className={`status-badge ${org.verified ? 'success' : 'accent'}`}
                >
                  {org.verified ? 'Verified' : 'Pending'}
                </span>
              </div>
              <p className="text-caption">{org.description}</p>
              <span className="text-caption">
                {org.services.map((s) => t(`help.${s}`)).join(' · ')} | {org.contact_phone}
              </span>
            </div>

            <div className="row-8">
              {!org.verified ? (
                <Button variant="primary" size="md" onClick={() => handleVerify(org.id, true)}>
                  {t('staff.admin.approve')}
                </Button>
              ) : null}
              {org.verified ? (
                <Button variant="destructive" size="md" onClick={() => handleVerify(org.id, false)}>
                  {t('staff.admin.reject')}
                </Button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </StaffLayout>
  );
}
