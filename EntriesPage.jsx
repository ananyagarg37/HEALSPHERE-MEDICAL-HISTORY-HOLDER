import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { api } from '../services/api';
import { CATEGORY_LIST } from '../utils/categories';
import { EntryCard } from '../components/entries/EntryCard';
import { EntryFormModal } from '../components/entries/EntryFormModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

/**
 * Dedicated Medical Entries Page
 * Full CRUD manager for Allergies, Basic Medical History, Medications, and Reports.
 */
export function EntriesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || '';

  const [entries, setEntries] = useState([]);
  const [counts, setCounts] = useState({ total: 0, allergy: 0, history: 0, medication: 0, report: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
        const res = await api.getEntries({ category: activeCategory, search });
      setEntries(res.entries || []);
      if (res.counts) setCounts(res.counts);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, search]);

  useEffect(() => {
    const timer = setTimeout(loadEntries, 150);
    return () => clearTimeout(timer);
  }, [loadEntries]);

  async function handleSave(payload) {
    if (editingEntry) {
      await api.updateEntry(editingEntry.id, payload);
    } else {
      await api.createEntry(payload);
    }
    setEditingEntry(null);
    await loadEntries();
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteEntry(deleteTarget.id);
      setDeleteTarget(null);
      await loadEntries();
    } finally {
      setDeleting(false);
    }
  }
   return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Medical Entries Vault
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add, update, and organize allergies, medical history, medications, and diagnostic reports.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEntry(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          Add Medical Entry
        </button>
      </div>

      {/* Category Filter Tabs + Search */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              activeCategory === ''
                ? 'bg-teal-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({counts.total})
          </button>
          {CATEGORY_LIST.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setSearchParams({ category: cat.key })}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                activeCategory === cat.key
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.shortLabel} ({counts[cat.key] || 0})
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search condition, drug, doctor..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-44 animate-pulse rounded-2xl bg-white" />
          <div className="h-44 animate-pulse rounded-2xl bg-white" />
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-base font-bold text-slate-800">
            No matching medical records
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your filter or click "Add Medical Entry" to record a new item.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {entries.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onEdit={(item) => {
                setEditingEntry(item);
                setModalOpen(true);
              }}
              onDelete={(item) => setDeleteTarget(item)}
            />
          ))}
        </div>
      )}

      <EntryFormModal
        open={modalOpen}
        initialEntry={editingEntry}
        defaultCategory={activeCategory || 'allergy'}
        onSave={handleSave}
        onClose={() => {
          setModalOpen(false);
          setEditingEntry(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Medical Entry?"
        message={`Permanently remove "${deleteTarget?.title}" from your encrypted HealSphere vault? This cannot be undone.`}
        confirmLabel="Delete Entry"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
