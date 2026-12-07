import { useCallback, useEffect, useState } from 'react';
import { Droplets, Plus, QrCode, Stethoscope } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { StatCards } from '../components/dashboard/StatCards';
import { RecentEntries } from '../components/dashboard/RecentEntries';
import { ShareHistoryTable } from '../components/dashboard/ShareHistoryTable';
import { EntryFormModal } from '../components/entries/EntryFormModal';
import { CreateShareModal } from '../components/share/CreateShareModal';
import { QrPreviewModal } from '../components/share/QrPreviewModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

/**
 * ============================================================================
 * Default Opening Dashboard (`DashboardPage.jsx`)
 * ============================================================================
 * Displays:
 *  1. Patient header & instant actions (Add Medical Entry / Generate Share QR)
 *  2. Overall counts of user entries across all 4 medical categories
 *  3. Recent medical entries snapshot
 *  4. Bottom section: QR Share History — who it was shared with, current active
 *     passes, scan counts, Revoke One, and Revoke All Active!
 * ============================================================================
 */

export function DashboardPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [entryCounts, setEntryCounts] = useState(null);
  const [shares, setShares] = useState([]);
  const [shareSummary, setShareSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);

  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [activeQrShare, setActiveQrShare] = useState(null);
  const [revokingId, setRevokingId] = useState(null);
  const [confirmRevokeAll, setConfirmRevokeAll] = useState(false);
  const [revokingAll, setRevokingAll] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const [entryRes, shareRes] = await Promise.all([api.getEntries(), api.getShares()]);
      setEntries(entryRes.entries || []);
      setEntryCounts(entryRes.counts || {});
      setShares(shareRes.shares || []);
      setShareSummary(shareRes.summary || {});
    } catch (err) {
        setBanner({ type: 'error', text: err.message || 'Failed to load dashboard data.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleSaveEntry(payload) {
    await api.createEntry(payload);
    setBanner({ type: 'success', text: 'Medical entry encrypted and saved to your vault.' });
    await loadDashboard();
  }
  async function handleCreateShare(payload) {
    const { share } = await api.createShare(payload);
    setBanner({ type: 'success', text: `Time-limited QR created for ${share.recipientName}.` });
    await loadDashboard();
    setActiveQrShare(share);
  }

  async function handleRevokeOne(share) {
    setRevokingId(share.id);
    try {
      const { share: updated } = await api.revokeShare(share.id);
      setBanner({ type: 'success', text: `Access revoked for ${share.recipientName}.` });
      await loadDashboard();
      if (activeQrShare?.id === share.id) {
        setActiveQrShare(updated);
      }
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setRevokingId(null);
    }
  }

  async function handleRevokeAll() {
    setRevokingAll(true);
    try {
      const res = await api.revokeAllShares();
      setConfirmRevokeAll(false);
      setBanner({
        type: 'success',
        text: `Revoked ${res.revokedCount} active QR pass(es). All shared links are now blocked.`,
      });
      await loadDashboard();
      setActiveQrShare(null);
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setRevokingAll(false);
    }
  }
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-32 animate-pulse rounded-2xl bg-white" />
          <div className="h-32 animate-pulse rounded-2xl bg-white" />
          <div className="h-32 animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {banner && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-medium ${
            banner.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          <span>{banner.text}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="ml-4 font-bold opacity-70 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}
      {/* Hero Greeting & Primary Actions */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'Patient'}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700">
              <Droplets className="h-3.5 w-3.5" />
              Blood Group: {user?.bloodGroup || 'Not set'}
            </span>
            {user?.primaryPhysician && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                <Stethoscope className="h-3.5 w-3.5 text-teal-600" />
                {user.primaryPhysician}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setEntryModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <Plus className="h-4 w-4 text-teal-600" />
            Add Medical Entry
          </button>
           <button
            type="button"
            onClick={() => setShareModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 hover:bg-teal-700"
          >
            <QrCode className="h-4 w-4" />
            Share via QR Code
          </button>
        </div>
      </section>

      {/* Overall Entry Statistics & Category Counts */}
      <StatCards entryCounts={entryCounts} shareSummary={shareSummary} />

      {/* Recent Medical Entries Overview */}
      <RecentEntries entries={entries} onOpenAddModal={() => setEntryModalOpen(true)} />

      {/* Bottom Dashboard Section: QR Share History + Revoke One / Revoke All */}
      <ShareHistoryTable
        shares={shares}
        revokingId={revokingId}
        onInspectQr={(share) => setActiveQrShare(share)}
        onRevokeOne={handleRevokeOne}
        onRevokeAll={() => setConfirmRevokeAll(true)}
        onOpenCreateShare={() => setShareModalOpen(true)}
      />

      {/* Modals */}
      <EntryFormModal
        open={entryModalOpen}
        onSave={handleSaveEntry}
        onClose={() => setEntryModalOpen(false)}
      />
      <CreateShareModal
        open={shareModalOpen}
        entries={entries}
        onCreateShare={handleCreateShare}
        onClose={() => setShareModalOpen(false)}
      />

      <QrPreviewModal
        share={activeQrShare}
        onRevoke={handleRevokeOne}
        onClose={() => setActiveQrShare(null)}
      />

      <ConfirmDialog
        open={confirmRevokeAll}
        title="Revoke All Active QR Passes?"
        message="Every doctor, clinic, or pharmacy currently holding an active HealSphere QR link will immediately lose access. You can generate a new QR pass anytime."
        confirmLabel="Revoke All Active"
        busy={revokingAll}
        onConfirm={handleRevokeAll}
        onCancel={() => setConfirmRevokeAll(false)}
      />
    </div>
  );
}
