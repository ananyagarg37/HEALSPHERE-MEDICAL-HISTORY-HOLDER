import { useMemo, useState } from 'react';
import { Check, Clock, QrCode, Shield, X } from 'lucide-react';
import { CATEGORY_LIST } from '../../utils/categories';

const DURATION_PRESETS = [
  { label: '15 mins', minutes: 15 },
  { label: '1 hour', minutes: 60 },
  { label: '6 hours', minutes: 360 },
  { label: '24 hours', minutes: 1440 },
  { label: '7 days', minutes: 10080 },
];

export function CreateShareModal({ open, entries, onCreateShare, onClose }) {
  const [recipientName, setRecipientName] = useState('');
  const [purpose, setPurpose] = useState('Doctor Consultation');
  const [allowedCategories, setAllowedCategories] = useState(['allergy', 'medication']);
  const [granularMode, setGranularMode] = useState(false);
  const [selectedEntryIds, setSelectedEntryIds] = useState([]);
  const [includeBasicProfile, setIncludeBasicProfile] = useState(true);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [customMinutes, setCustomMinutes] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const filteredEntries = useMemo(
    () => (entries || []).filter((e) => allowedCategories.includes(e.category)),
    [entries, allowedCategories]
  );

  if (!open) return null;

  const toggleCategory = (catKey) =>
    setAllowedCategories((prev) => (prev.includes(catKey) ? prev.filter((c) => c !== catKey) : [...prev, catKey]));

  const toggleEntryId = (id) =>
    setSelectedEntryIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!recipientName.trim()) return setError('Enter the doctor, clinic, or pharmacy name.');
    if (allowedCategories.length === 0) return setError('Select at least one medical category to share.');

    const effectiveMinutes = customMinutes ? Number(customMinutes) : durationMinutes;
    if (!Number.isFinite(effectiveMinutes) || effectiveMinutes < 1) {
      return setError('Please choose a valid access duration (minimum 1 minute).');
    }

    setCreating(true);
    try {
      await onCreateShare({
        recipientName: recipientName.trim(),
        purpose: purpose.trim() || 'Medical Consultation',
        allowedCategories,
        selectedEntryIds: granularMode ? selectedEntryIds : [],
        includeBasicProfile,
        durationMinutes: effectiveMinutes,
      });
      setRecipientName('');
      setCustomMinutes('');
      setSelectedEntryIds([]);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not generate QR pass.');
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">Create Selective Time-Locked QR Pass</h2>
              <p className="text-xs text-slate-500">Share only what is needed, only for the time you approve</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">{error}</div>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Share With (Doctor / Clinic / Lab) *</label>
              <input type="text" required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="e.g., Dr. Mehta — City Care Clinic" className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Purpose</label>
              <input type="text" value={purpose} onChange={(e) => setPurpose(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500" />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">1. Select Medical Categories to Reveal</label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {CATEGORY_LIST.map((cat) => {
                const selected = allowedCategories.includes(cat.key);
                const count = (entries || []).filter((e) => e.category === cat.key).length;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => toggleCategory(cat.key)}
                    className={`flex items-start justify-between rounded-xl border p-3 text-left transition ${
                      selected ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{cat.label} ({count})</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{cat.description}</p>
                    </div>
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${selected ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300 bg-white'}`}>
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-800">Granular Record Picker (Optional)</p>
                <p className="text-[11px] text-slate-500">Pick individual entries instead of sharing every item in the selected categories</p>
              </div>
              <input type="checkbox" checked={granularMode} onChange={(e) => setGranularMode(e.target.checked)} className="h-4 w-4 accent-teal-600" />
            </div>

            {granularMode && (
              <div className="mt-3 max-h-40 space-y-1.5 overflow-y-auto border-t border-slate-200 pt-3">
                {filteredEntries.map((item) => (
                  <label key={item.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-white px-3 py-1.5 text-xs hover:bg-teal-50/50">
                    <input type="checkbox" checked={selectedEntryIds.includes(item.id)} onChange={() => toggleEntryId(item.id)} className="h-3.5 w-3.5 accent-teal-600" />
                    <span className="font-medium text-slate-800">{item.title}</span>
                    <span className="ml-auto capitalize text-slate-400">{item.category}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-4 py-3 text-xs">
            <input type="checkbox" checked={includeBasicProfile} onChange={(e) => setIncludeBasicProfile(e.target.checked)} className="h-4 w-4 accent-teal-600" />
            <Shield className="h-4 w-4 text-teal-600" />
            <span className="text-slate-700">Include basic emergency identity (Name, Blood Group, DOB & Emergency Contact)</span>
          </label>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Clock className="h-3.5 w-3.5 text-teal-600" />
              2. Access Expiration Window
            </label>
            <div className="flex flex-wrap gap-2">
              {DURATION_PRESETS.map((preset) => (
                <button
                  key={preset.minutes}
                  type="button"
                  onClick={() => {
                    setDurationMinutes(preset.minutes);
                    setCustomMinutes('');
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    !customMinutes && durationMinutes === preset.minutes ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
              <input type="number" min="1" max="43200" value={customMinutes} onChange={(e) => setCustomMinutes(e.target.value)} placeholder="Custom mins" className="w-36 rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-teal-500" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={creating} className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-50">
              <QrCode className="h-4 w-4" />
              {creating ? 'Generating...' : 'Generate Scannable QR'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}