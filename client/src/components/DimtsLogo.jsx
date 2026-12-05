import { useId } from 'react';

export function DimtsLogo({ size = 34, variant = 'solid', className = '' }) {
  const gradId = useId();
  const isSidebar = variant === 'sidebar';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ flexShrink: 0, display: 'block' }}
    >
      {!isSidebar ? (
        <defs>
          <linearGradient id={gradId} x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#654B8E" />
            <stop offset="100%" stopColor="#3A2954" />
          </linearGradient>
        </defs>
      ) : null}

      <rect
        x="0.5"
        y="0.5"
        width="35"
        height="35"
        rx="10"
        fill={isSidebar ? 'rgba(255, 255, 255, 0.14)' : `url(#${gradId})`}
        stroke={isSidebar ? 'rgba(233, 166, 181, 0.48)' : 'rgba(233, 166, 181, 0.32)'}
        strokeWidth="1"
      />

      {/* Protective shield silhouette */}
      <path
        d="M18 5.2L28.2 9.4V16.8C28.2 23.1 23.8 28.1 18 30.2C12.2 28.1 7.8 23.1 7.8 16.8V9.4L18 5.2Z"
        fill="rgba(255, 255, 255, 0.06)"
        stroke="#E9A6B5"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Rising voice waveform ("Dimts" = Voice) */}
      <rect x="10.1" y="14.6" width="2.2" height="5.2" rx="1.1" fill="#E9A6B5" />
      <rect x="13.5" y="12.6" width="2.2" height="9.2" rx="1.1" fill="#F9E9EE" />
      <rect x="16.9" y="10.2" width="2.2" height="14.0" rx="1.1" fill="#FFFFFF" />
      <rect x="20.3" y="12.6" width="2.2" height="9.2" rx="1.1" fill="#F9E9EE" />
      <rect x="23.7" y="14.6" width="2.2" height="5.2" rx="1.1" fill="#E9A6B5" />
    </svg>
  );
}
