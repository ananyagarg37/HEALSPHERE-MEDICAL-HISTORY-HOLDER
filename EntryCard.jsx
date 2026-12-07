import { Calendar, Lock, Pencil, Trash2 } from 'lucide-react';
import { CategoryBadge } from '../common/CategoryBadge';
import { CATEGORY_META, formatDate } from '../../utils/categories';

export function EntryCard({ entry, onEdit, onDelete }) {
  const meta = CATEGORY_META[entry.category] || CATEGORY_META.history;
  const d = entry.details || {};

  return (
    <article className={`flex flex-col justify-between rounded-2xl border border-slate-200/80 border-l-4 bg-white p-5 shadow-sm transition hover:shadow-md ${meta.accentBorder}`}>
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={entry.category} />
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-700">
              {entry.status}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button type="button" onClick={() => onEdit(entry)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700" title="Edit entry">
              <Pencil className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => onDelete(entry)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Delete entry">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <h3 className="mt-3 font-display text-base font-bold text-slate-900">{entry.title}</h3>

        <div className="mt-2 space-y-1.5 text-xs text-slate-600">
          {d.severity && <p><span className="font-semibold text-slate-700">Severity:</span> {d.severity}</p>}
          {d.reaction && <p><span className="font-semibold text-slate-700">Reaction:</span> {d.reaction}</p>}
          {d.dosage && <p><span className="font-semibold text-slate-700">Dosage:</span> {d.dosage} {d.frequency ? `• ${d.frequency}` : ''}</p>}
          {d.reportFileName && <p><span className="font-semibold text-slate-700">Report Ref:</span> {d.reportFileName}</p>}
          {d.reportSummary && <p className="rounded-lg bg-sky-50/70 p-2 text-slate-700">{d.reportSummary}</p>}
          {d.description && <p className="leading-relaxed text-slate-600">{d.description}</p>}
        </div>
      </div>

      <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
        {d.privateNotes && (
          <div className="flex items-start gap-1.5 rounded-lg bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-800">
            <Lock className="mt-0.5 h-3 w-3 shrink-0" />
            <span><strong>Private Note (Never shared on QR):</strong> {d.privateNotes}</span>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>{d.facilityName || d.prescribedBy || d.diagnosedBy || 'Personal Vault Record'}</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Calendar className="h-3 w-3" />
            {formatDate(entry.recordDate)}
          </span>
        </div>
      </div>
    </article>
  );
}