import { AppBar } from './AppBar';

export function SurvivorLayout({
  children,
  stickyFooter = null,
  showBack = false,
  onBack,
  showExitTooltip = false,
  showEmergencyStrip = true,
}) {
  return (
    <div className="survivor-shell">
      <div className="survivor-column">
        <AppBar
          showBack={showBack}
          onBack={onBack}
          showExitTooltip={showExitTooltip}
          showEmergencyStrip={showEmergencyStrip}
        />
        <main className="survivor-main">{children}</main>
        {stickyFooter ? <div className="survivor-sticky-actions">{stickyFooter}</div> : null}
      </div>
    </div>
  );
}
