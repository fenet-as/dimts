import {
  Clock,
  Send,
  CheckCircle2,
  Loader,
  CheckCheck,
  XCircle,
  MessageCircle,
  Undo2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

const STATUS_STYLE = {
  pending_consent: { tone: 'accent', Icon: Clock },
  sent: { tone: 'info', Icon: Send },
  accepted: { tone: 'success', Icon: CheckCircle2 },
  in_progress: { tone: 'info', Icon: Loader },
  resolved: { tone: 'success', Icon: CheckCheck },
  rejected: { tone: 'neutral', Icon: XCircle },
  clarification_requested: { tone: 'accent', Icon: MessageCircle },
  withdrawn: { tone: 'neutral', Icon: Undo2 },
};

export function StatusBadge({ status }) {
  const { t } = useTranslation();
  const cfg = STATUS_STYLE[status] || STATUS_STYLE.sent;
  const Icon = cfg.Icon;

  return (
    <span className={`status-badge ${cfg.tone}`}>
      <Icon size={14} strokeWidth={2.2} aria-hidden="true" />
      <span>{t(`status.${status}`, status)}</span>
    </span>
  );
}
