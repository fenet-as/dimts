import { Check } from 'lucide-react';

export function ChoiceCard({
  icon = null,
  title,
  description = '',
  selected = false,
  selectionType = 'multi',
  onToggle,
}) {
  return (
    <button
      type="button"
      role={selectionType === 'single' ? 'radio' : 'checkbox'}
      aria-checked={selected}
      className={`choice-card ${selected ? 'selected' : ''}`}
      onClick={onToggle}
    >
      {icon ? <span className="choice-card-icon">{icon}</span> : null}
      <span className="choice-card-body">
        <span className="text-h3">{title}</span>
        {description ? <span className="text-caption">{description}</span> : null}
      </span>
      <span className={`choice-card-check ${selectionType === 'single' ? 'radio' : ''}`} aria-hidden="true">
        {selected ? <Check size={16} strokeWidth={3} /> : null}
      </span>
    </button>
  );
}
