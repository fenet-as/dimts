import { LogOut, Inbox, Building2, ListChecks, ShieldCheck, FileText, Clock, CheckCircle2 } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
import { Button } from './Button';
import { DimtsLogo } from './DimtsLogo';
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
        <div className="staff-sidebar-header" style={{ gap: 'var(--space-8)' }}>
          <DimtsLogo size={34} variant="sidebar" />
          <span className="text-h3 staff-sidebar-brand">{t('app.title')}</span>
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

        {staffUser?.role === 'org_staff' ? (
          <div className="sidebar-verified-card">
            <CheckCircle2 size={18} style={{ color: 'var(--color-success-700)', flexShrink: 0 }} aria-hidden="true" />
            <span>{t('staff.org.verifiedBadge')}</span>
          </div>
        ) : null}

        <div className="staff-sidebar-footer">
          <div className="text-caption staff-sidebar-user">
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
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </header>
        <main className="staff-content">{children}</main>
      </div>
    </div>
  );
}
