import {
  Stethoscope,
  Scale,
  HeartHandshake,
  Home,
  Shield,
  HelpCircle,
} from 'lucide-react';

const ICON_MAP = {
  medical: Stethoscope,
  legal: Scale,
  psychological: HeartHandshake,
  shelter: Home,
  protection: Shield,
  unsure: HelpCircle,
};

export function ServiceIcon({ service, size = 24 }) {
  const Icon = ICON_MAP[service] || HelpCircle;
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}
