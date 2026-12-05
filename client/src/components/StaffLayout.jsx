import { LogOut, Inbox, Building2, ListChecks, ShieldCheck, FileText, Clock } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from './LanguageToggle';
import { Button } from './Button';
import { apiClient } from '../api/client';
import { useAppState } from '../state/AppStateContext';

export function StaffLayout({ title, children }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { staffUser, setStaffUser } = useAppState();

  const handleLogout = () => {
    apiClient.staffLogout();
    setStaffUser(null);
    navigate('/staff/login');
  };

  const navItems =
    staffUser?.role === 'org_staff'
      ? [
          { to: '/org/referrals', label: t('staff.org.navReferrals'), Icon: Inbox },
          { to: '/org/profile', label: t('staff.org.navProfile'), Icon: Building2 },
        ]
      : staffUser?.role === 'coordinator'
      ? [
          { to: '/coordinator/queue', label: t('staff.coordinator.navQueue'), Icon: ListChecks },
          { to: '/coordinator/followups', label: t('staff.coordinator.navFollowup'), Icon: Clock },
        ]
      : staffUser?.role === 'admin'
      ? [
          { to: '/admin/organizations', label: t('staff.admin.navPending'), Icon: ShieldCheck },
          { to: '/admin/audit', label: t('staff.admin.navAudit'), Icon: FileText },
        ]
      : [];

  return (
    <div className="staff-shell">
      <aside className="staff-sidebar">
        <div
          style={{
            height: 64,
            padding: '0 var(--space-16)',
            borderBottom: '1px solid var(--color-neutral-300)',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <span className="text-h3" style={{ color: 'var(--color-primary-700)' }}>
            {t('app.title')}
          </span>
        </div>

        <nav className="stack-8" style={{ padding: 'var(--space-12)', flex: 1 }}>
          {navItems.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: 'var(--space-16)', borderTop: '1px solid var(--color-neutral-300)' }}>
          <div className="text-caption" style={{ marginBottom: 'var(--space-8)' }}>
            {staffUser?.name || staffUser?.email}
          </div>
          <Button
            variant="secondary"
            size="md"
            fullWidth
            icon={<LogOut size={16} aria-hidden="true" />}
            onClick={handleLogout}
          >
            {t('staff.signOut')}
          </Button>
        </div>
      </aside>

      <div className="staff-main-wrap">
        <header className="staff-topbar">
          <h1 className="text-h2">{title}</h1>
          <div className="row-12">
            <LanguageToggle />
          </div>
        </header>
        <main className="staff-content">{children}</main>
      </div>
    </div>
  );
}
