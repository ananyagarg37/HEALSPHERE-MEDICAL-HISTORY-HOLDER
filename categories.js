export const CATEGORY_META = {
  allergy: {
    key: 'allergy',
    label: 'Allergies',
    shortLabel: 'Allergy',
    description: 'Drug, food, or environmental reactions & severity',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    iconBgClass: 'bg-rose-100 text-rose-700',
    accentBorder: 'border-l-rose-500',
  },
  history: {
    key: 'history',
    label: 'Basic Medical History',
    shortLabel: 'History',
    description: 'Surgeries, chronic conditions & clinical background',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconBgClass: 'bg-indigo-100 text-indigo-700',
    accentBorder: 'border-l-indigo-500',
  },
  medication: {
    key: 'medication',
    label: 'Medications',
    shortLabel: 'Medication',
    description: 'Active prescriptions, supplements & dosage schedules',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBgClass: 'bg-emerald-100 text-emerald-700',
    accentBorder: 'border-l-emerald-500',
  },
  report: {
    key: 'report',
    label: 'Medical Reports',
    shortLabel: 'Report',
    description: 'Lab panels, ECGs, imaging & diagnostic summaries',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    iconBgClass: 'bg-sky-100 text-sky-700',
    accentBorder: 'border-l-sky-500',
  },
};

export const CATEGORY_LIST = [
  CATEGORY_META.allergy,
  CATEGORY_META.history,
  CATEGORY_META.medication,
  CATEGORY_META.report,
];

export function formatDate(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(dateInput) {
  if (!dateInput) return 'Never';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function formatRemainingTime(expiresAt) {
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (diffMs <= 0) return 'Expired';

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  if (minutes > 0) return `${minutes}m ${seconds}s left`;
  return `${seconds}s left`;
}