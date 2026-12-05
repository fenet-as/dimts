import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function ProgressDots({ current, total }) {
  const { t } = useTranslation();

  return (
    <div className="stepper-wrap" aria-label={t('common.stepOf', { current, total })}>
      <div className="stepper-track">
        {Array.from({ length: total }, (_, idx) => {
          const step = idx + 1;
          const isDone = step < current;
          const isCurrent = step === current;
          return (
            <div key={step} className="stepper-item">
              {idx > 0 ? (
                <span className={`stepper-line ${step <= current ? 'active' : ''}`} aria-hidden="true" />
              ) : null}
              <span
                className={`stepper-circle ${isDone ? 'done' : isCurrent ? 'current' : ''}`}
                aria-hidden="true"
              >
                {isDone ? <Check size={14} strokeWidth={3} /> : step}
              </span>
            </div>
          );
        })}
      </div>
      <span className="text-caption">{t('common.stepOf', { current, total })}</span>
    </div>
  );
}
