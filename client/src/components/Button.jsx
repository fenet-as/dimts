import './components.css';

export function Button({
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  loading = false,
  icon = null,
  children,
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    fullWidth ? 'btn-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...props}>
      {loading ? (
        <span aria-live="polite">•••</span>
      ) : (
        <>
          {icon}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}
