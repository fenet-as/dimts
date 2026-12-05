import { useState } from 'react';
import { Building2, FileCheck2, FilePlus2, Home, Phone, Shield } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppBar } from './AppBar';
import { QuickExit } from './QuickExit';

export function SurvivorLayout({
  children,
  stickyFooter = null,
  showBack = false,
  onBack,
  showExitTooltip = false,
  wide = false,
}) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: t('nav.home'), Icon: Home, match: (p) => p === '/' },
    {
      to: '/intake/support',
      label: t('nav.findHelp'),
      Icon: FilePlus2,
      match: (p) => p.startsWith('/intake'),
    },
    {
      to: '/case/check',
      label: t('nav.checkCase'),
      Icon: FileCheck2,
      match: (p) => p.startsWith('/case'),
    },
    {
      to: '/emergency',
      label: t('nav.emergencyInfo'),
      Icon: Phone,
      match: (p) => p.startsWith('/emergency'),
    },
    {
      to: '/staff/login',
      label: t('nav.staffPortal'),
      Icon: Building2,
      match: (p) => p.startsWith('/staff') || p.startsWith('/org'),
    },
  ];

  return (
    <div className="survivor-shell">
      <aside className={`survivor-sidebar ${menuOpen ? 'mobile-open' : ''}`}>
        <div className="staff-sidebar-header" style={{ gap: 'var(--space-8)' }}>
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-8)',
              backgroundColor: 'rgba(255, 255, 255, 0.16)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            <Shield size={18} strokeWidth={2.2} />
          </span>
          <span className="text-h3 staff-sidebar-brand" style={{ fontSize: 16 }}>
            {t('app.title')}
          </span>
        </div>

        <nav className="stack-8" style={{ padding: 'var(--space-12)', flex: 1 }}>
          {navItems.map(({ to, label, Icon, match }) => {
            const isActive = match(pathname);
            return (
              <NavLink
                key={to}
                to={to}
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="staff-sidebar-footer">
          <QuickExit />
        </div>
      </aside>

      <div className="survivor-main-wrap">
        <AppBar
          showBack={showBack}
          onBack={onBack}
          showExitTooltip={showExitTooltip}
          menuOpen={menuOpen}
          onToggleMenu={() => setMenuOpen((v) => !v)}
        />
        <div className={`survivor-column ${wide ? 'wide' : ''}`}>
          <main className="survivor-main">{children}</main>
          {stickyFooter ? <div className="survivor-sticky-actions">{stickyFooter}</div> : null}
        </div>
      </div>
    </div>
  );
}
