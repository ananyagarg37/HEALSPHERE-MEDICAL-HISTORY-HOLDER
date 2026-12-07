import { Activity, AlertTriangle, FileText, HeartPulse, Pill, QrCode } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function StatCards({ entryCounts, shareSummary }) {
  const navigate = useNavigate();

  const categoryCards = [
    { key: 'allergy', label: 'Allergies', count: entryCounts?.allergy ?? 0, icon: AlertTriangle, iconClass: 'bg-rose-100 text-rose-600', ringClass: 'hover:border-rose-300', sub: 'Drug & food triggers' },
    { key: 'history', label: 'Basic Medical History', count: entryCounts?.history ?? 0, icon: HeartPulse, iconClass: 'bg-indigo-100 text-indigo-600', ringClass: 'hover:border-indigo-300', sub: 'Conditions & surgeries' },
    { key: 'medication', label: 'Medications', count: entryCounts?.medication ?? 0, icon: Pill, iconClass: 'bg-emerald-100 text-emerald-600', ringClass: 'hover:border-emerald-300', sub: 'Prescriptions & doses' },
    { key: 'report', label: 'Medical Reports', count: entryCounts?.report ?? 0, icon: FileText, iconClass: 'bg-sky-100 text-sky-600', ringClass: 'hover:border-sky-300', sub: 'Labs, ECGs & scans' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Medical Entries</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
              <Activity className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-slate-900">
            {entryCounts?.total ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">Encrypted at rest inside your HealSphere vault</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Currently Shared QR Passes</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <QrCode className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-slate-900">
            {shareSummary?.active ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {shareSummary?.total ?? 0} total shares ({shareSummary?.revoked ?? 0} revoked, {shareSummary?.expired ?? 0} expired)
          </p>
        </div>

        <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-600 to-teal-700 p-5 text-white shadow-sm sm:col-span-2 lg:col-span-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-100">Privacy Rule</span>
          <p className="mt-2 font-display text-lg font-bold leading-snug">Selective Time-Locked Sharing</p>
          <p className="mt-1.5 text-xs leading-relaxed text-teal-50/90">
            Doctors only see categories you choose for the exact duration you set. Revoke access anytime.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {categoryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => navigate(`/entries?category=${card.key}`)}
              className={`group rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${card.ringClass}`}
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.iconClass}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="font-display text-2xl font-extrabold tabular-nums text-slate-900">{card.count}</span>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800 group-hover:text-teal-700">{card.label}</p>
              <p className="mt-0.5 text-xs text-slate-500">{card.sub}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}