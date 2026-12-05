import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { StaffLayout } from '../../components/StaffLayout';
import { InfoBanner } from '../../components/Banners';
import { Button } from '../../components/Button';
import { apiClient } from '../../api/client';
import { useAppState } from '../../state/AppStateContext';

export function OrgProfilePage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { staffUser } = useAppState();
  const isAm = i18n.language === 'am';

  const [meta, setMeta] = useState({ services: [], areas: [] });
  const [profile, setProfile] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!staffUser || staffUser.role !== 'org_staff') {
      navigate('/staff/login', { replace: true });
      return;
    }
    Promise.all([apiClient.getMeta(), apiClient.getOrgProfile()]).then(([m, p]) => {
      setMeta(m);
      setProfile({ ...p });
    });
  }, [staffUser, navigate]);

  const toggleArr = (field, val) => {
    setSaved(false);
    setProfile((prev) => ({
      ...prev,
      [field]: prev[field].includes(val)
        ? prev[field].filter((x) => x !== val)
        : [...prev[field], val],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await apiClient.updateOrgProfile(profile);
    setSaved(true);
  };

  const subcities = meta.areas.filter((a) => a.parent_id !== null);

  return (
    <StaffLayout title={t('staff.org.navProfile')}>
      {saved ? <InfoBanner>{t('common.save')} ✓</InfoBanner> : null}

      {profile ? (
        <form onSubmit={handleSave} className="panel-card stack-16" style={{ maxWidth: 680 }}>
          <div className="field-group">
            <label htmlFor="p-name" className="field-label">Organization name</label>
            <input
              id="p-name"
              className="field-input"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="p-phone" className="field-label">Phone</label>
            <input
              id="p-phone"
              className="field-input"
              value={profile.contact_phone}
              onChange={(e) => setProfile({ ...profile, contact_phone: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="p-hours" className="field-label">Hours</label>
            <input
              id="p-hours"
              className="field-input"
              value={profile.hours || ''}
              onChange={(e) => setProfile({ ...profile, hours: e.target.value })}
            />
          </div>

          <div className="stack-8">
            <span className="field-label">{t('staff.org.navServices')}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {meta.services.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`filter-chip ${profile.services.includes(s.id) ? 'active' : ''}`}
                  onClick={() => toggleArr('services', s.id)}
                >
                  {t(`help.${s.id}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="stack-8">
            <span className="field-label">Areas served</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {subcities.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`filter-chip ${profile.areaIds.includes(a.id) ? 'active' : ''}`}
                  onClick={() => toggleArr('areaIds', a.id)}
                >
                  {isAm && a.name_am ? a.name_am : a.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Button type="submit" variant="primary" size="md">
              {t('common.save')}
            </Button>
          </div>
        </form>
      ) : null}
    </StaffLayout>
  );
}
