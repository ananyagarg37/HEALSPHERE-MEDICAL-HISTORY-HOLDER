import { AlertTriangle, FileText, HeartPulse, Pill } from 'lucide-react';
import { CATEGORY_META } from '../../utils/categories';

const ICONS = {
  allergy: AlertTriangle,
  history: HeartPulse,
  medication: Pill,
  report: FileText,
};

export function CategoryBadge({ category, short = false }) {
  const meta = CATEGORY_META[category] || CATEGORY_META.history;
  const Icon = ICONS[category] || HeartPulse;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}>
      <Icon className="h-3 w-3" />
      {short ? meta.shortLabel : meta.label}
    </span>
  );
}