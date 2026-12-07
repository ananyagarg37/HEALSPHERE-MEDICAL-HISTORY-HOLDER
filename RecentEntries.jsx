import { ArrowRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryBadge } from '../common/CategoryBadge';
import { CATEGORY_META, formatDate } from '../../utils/categories';

export function RecentEntries({ entries, onOpenAddModal }) {
  const recent = (entries || []).slice(0, 5);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">Your Medical History Snapshot</h2>
          <p className="text-xs text-slate-500">Most recent encrypted entries across allergies, history, medications & reports</p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onOpenAddModal} className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100">
            <Plus className="h-3.5 w-3.5" />
            Quick Entry
          </button>
          <Link to="/entries" className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Manage All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {recent.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-600">No medical entries recorded yet.</p>
          <p className="mt-1 text-xs text-slate-400">Add your first allergy, medication, history, or lab report to build your vault.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {recent.map((entry) => {
            const meta = CATEGORY_META[entry.category] || CATEGORY_META.history;
            return (
              <div key={entry.id} className={`flex flex-col justify-between gap-2 border-l-4 px-6 py-3.5 sm:flex-row sm:items-center ${meta.accentBorder}`}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <CategoryBadge category={entry.category} short />
                    <span className="truncate text-sm font-semibold text-slate-900">{entry.title}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-500">
                    {entry.details?.reaction || entry.details?.dosage || entry.details?.reportSummary || entry.details?.description || 'Encrypted clinical record'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium capitalize text-slate-700">{entry.status}</span>
                  <span className="tabular-nums">{formatDate(entry.recordDate)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}