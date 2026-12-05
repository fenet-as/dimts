import { AppBar } from './AppBar';

export function SurvivorLayout({
  children,
  stickyFooter = null,
  showBack = false,
  onBack,
  showExitTooltip = false,
  wide = false,
}) {
  return (
    <div className="survivor-shell">
      <div className={`survivor-column ${wide ? 'wide' : ''}`}>
        <AppBar
          showBack={showBack}
          onBack={onBack}
          showExitTooltip={showExitTooltip}
        />
        <main className="survivor-main">{children}</main>
        {stickyFooter ? <div className="survivor-sticky-actions">{stickyFooter}</div> : null}
      </div>
    </div>
  );
}
