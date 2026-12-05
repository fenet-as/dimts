import { useTranslation } from 'react-i18next';

export function ProgressDots({ current, total }) {
  const { t } = useTranslation();

  return (
    <div className="progress-wrap">
      <div className="progress-dots" aria-hidden="true">
        {Array.from({ length: total }, (_, idx) => {
          const step = idx + 1;
          const cls =
            step < current
              ? 'progress-dot done'
              : step === current
              ? 'progress-dot current'
              : 'progress-dot';
          return <span key={step} className={cls} />;
        })}
      </div>
      <span className="text-caption">{t('common.stepOf', { current, total })}</span>
    </div>
  );
}
