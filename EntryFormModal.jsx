import { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { CATEGORY_LIST } from '../../utils/categories';

const INITIAL_FORM = {
  category: 'allergy',
  title: '',
  status: 'active',
  recordDate: new Date().toISOString().slice(0, 10),
  severity: '',
  reaction: '',
  dosage: '',
  frequency: '',
  prescribedBy: '',
  diagnosedBy: '',
  facilityName: '',
  reportFileName: '',
  reportSummary: '',
  description: '',
  privateNotes: '',
};

export function EntryFormModal({ open, initialEntry, defaultCategory, onSave, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialEntry) {
      const d = initialEntry.details || {};
      setForm({
        category: initialEntry.category,
        title: initialEntry.title || '',
        status: initialEntry.status || 'active',
        recordDate: initialEntry.recordDate ? new Date(initialEntry.recordDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        severity: d.severity || '',
        reaction: d.reaction || '',
        dosage: d.dosage || '',
        frequency: d.frequency || '',
        prescribedBy: d.prescribedBy || '',
        diagnosedBy: d.diagnosedBy || '',
        facilityName: d.facilityName || '',
        reportFileName: d.reportFileName || '',
        reportSummary: d.reportSummary || '',
        description: d.description || '',
        privateNotes: d.privateNotes || '',
      });
    } else {
      setForm({ ...INITIAL_FORM, category: defaultCategory || 'allergy', recordDate: new Date().toISOString().slice(0, 10) });
    }
  }, [open, initialEntry, defaultCategory]);

  if (!open) return null;
  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Please enter a title or condition name.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        category: form.category,
        title: form.title.trim(),
        status: form.status,
        recordDate: form.recordDate,
        details: {
          severity: form.severity.trim(),
          reaction: form.reaction.trim(),
          dosage: form.dosage.trim(),
          frequency: form.frequency.trim(),
          prescribedBy: form.prescribedBy.trim(),
          diagnosedBy: form.diagnosedBy.trim(),
          facilityName: form.facilityName.trim(),
          reportFileName: form.reportFileName.trim(),
          reportSummary: form.reportSummary.trim(),
          description: form.description.trim(),
          privateNotes: form.privateNotes.trim(),
        },
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save entry.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">{initialEntry ? 'Edit Medical Entry' : 'Add Medical Entry'}</h2>
            <p className="text-xs text-slate-500">Encrypted with AES-256-GCM before saving to your vault</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">{error}</div>}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Medical Category</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CATEGORY_LIST.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setField('category', cat.key)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    form.category === cat.key ? 'border-teal-600 bg-teal-50 text-teal-800 ring-1 ring-teal-600' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Title / Name *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="e.g., Penicillin Allergy / Metformin 500mg"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500">
                <option value="active">Active</option>
                <option value="ongoing">Ongoing</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Record Date</label>
              <input type="date" value={form.recordDate} onChange={(e) => setField('recordDate', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Hospital / Clinic / Lab</label>
              <input type="text" value={form.facilityName} onChange={(e) => setField('facilityName', e.target.value)} placeholder="e.g., Apollo Hospital" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
            </div>
          </div>

          {form.category === 'allergy' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Severity</label>
                <input type="text" value={form.severity} onChange={(e) => setField('severity', e.target.value)} placeholder="Mild / Moderate / Severe" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Observed Reaction</label>
                <input type="text" value={form.reaction} onChange={(e) => setField('reaction', e.target.value)} placeholder="e.g., Hives, swelling" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
              </div>
            </div>
          )}

          {form.category === 'medication' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Dosage</label>
                <input type="text" value={form.dosage} onChange={(e) => setField('dosage', e.target.value)} placeholder="e.g., 500mg" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Frequency</label>
                <input type="text" value={form.frequency} onChange={(e) => setField('frequency', e.target.value)} placeholder="e.g., Twice daily" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Prescribed By</label>
                <input type="text" value={form.prescribedBy} onChange={(e) => setField('prescribedBy', e.target.value)} placeholder="Dr. Name" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
              </div>
            </div>
          )}

          {form.category === 'report' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Report Reference / File Name</label>
                <input type="text" value={form.reportFileName} onChange={(e) => setField('reportFileName', e.target.value)} placeholder="e.g., CBC_2026.pdf" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Ordered / Reviewed By</label>
                <input type="text" value={form.diagnosedBy} onChange={(e) => setField('diagnosedBy', e.target.value)} placeholder="Dr. Name" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Key Lab / Report Findings</label>
                <textarea rows={2} value={form.reportSummary} onChange={(e) => setField('reportSummary', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Clinical Notes (Visible when this category is shared via QR)</label>
            <textarea rows={2} value={form.description} onChange={(e) => setField('description', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-amber-900">
              <Lock className="h-3.5 w-3.5" />
              Private Patient-Only Note (Strictly excluded from ALL QR shares)
            </label>
            <input type="text" value={form.privateNotes} onChange={(e) => setField('privateNotes', e.target.value)} placeholder="Personal reminder doctors will never see..." className="w-full rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-amber-400" />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-50">
              {saving ? 'Encrypting & Saving...' : initialEntry ? 'Save Changes' : 'Save to Vault'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}