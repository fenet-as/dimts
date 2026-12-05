import { Button } from './Button';

export function ConfirmDialog({
  open,
  title,
  body,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  loading = false,
}) {
  if (!open) return null;

  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <div className="dialog-card">
        <h2 id="dialog-title" className="text-h2">
          {title}
        </h2>
        <p className="text-body" style={{ color: 'var(--color-neutral-700)' }}>
          {body}
        </p>
        {/* Cancel on top on mobile to prevent accidental destructive taps (Figma Spec 3.10) */}
        <div className="stack-8">
          <Button variant="secondary" size="lg" fullWidth onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant="destructive" size="lg" fullWidth onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
