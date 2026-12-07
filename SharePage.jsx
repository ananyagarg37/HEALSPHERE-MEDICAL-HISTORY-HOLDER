import { useCallback, useEffect, useState } from 'react';
import { Plus, QrCode } from 'lucide-react';
import { api } from '../services/api';
import { ShareHistoryTable } from '../components/dashboard/ShareHistoryTable';
import { CreateShareModal } from '../components/share/CreateShareModal';
import { QrPreviewModal } from '../components/share/QrPreviewModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

/**
 * Dedicated Selective QR Sharing Studio
 */
export function SharePage() {
  const [entries, setEntries] = useState([]);
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [previewShare, setPreviewShare] = useState(null);
  const [revokingId, setRevokingId] = useState(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const [revokingAll, setRevokingAll] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [eRes, sRes] = await Promise.all([api.getEntries(), api.getShares()]);
      setEntries(eRes.entries || []);
      setShares(sRes.shares || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreateShare(payload) {
    const { share } = await api.createShare(payload);
    await loadData();
    setPreviewShare(share);
  }

  async function handleRevokeOne(share) {
    setRevokingId(share.id);
    try {
      const { share: updated } = await api.revokeShare(share.id);
      await loadData();
      if (previewShare?.id === share.id) setPreviewShare(updated);
    } finally {
      setRevokingId(null);
    }
  }

  async function handleRevokeAll() {
    setRevokingAll(true);
    try {
      await api.revokeAllShares();
      setConfirmAll(false);
      setPreviewShare(null);
      await loadData();
    } finally {
      setRevokingAll(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Selective QR Share Studio
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Generate temporary, scannable QR passes revealing only the records you approve.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          Generate New QR Pass
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-teal-700">Step 1 • Pick Scope</p>
          <p className="mt-1 text-sm font-bold text-slate-900">Category or Record Level</p>
          <p className="mt-1 text-xs text-slate-500">
            Share only Allergies at a pharmacy, or Lab Reports + History for a specialist visit.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-teal-700">Step 2 • Set Timer</p>
          <p className="mt-1 text-sm font-bold text-slate-900">Auto-Expiring Tokens</p>
          <p className="mt-1 text-xs text-slate-500">
            Passes automatically lock after 15 mins, 1 hour, 24 hours, or your custom window.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-teal-700">Step 3 • Instant Kill Switch</p>
          <p className="mt-1 text-sm font-bold text-slate-900">Revoke One or All</p>
          <p className="mt-1 text-xs text-slate-500">
            Revocation takes effect immediately on the backend — even a previously scanned link locks out.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : (
        <ShareHistoryTable
          shares={shares}
          revokingId={revokingId}
          onInspectQr={(s) => setPreviewShare(s)}
          onRevokeOne={handleRevokeOne}
          onRevokeAll={() => setConfirmAll(true)}
          onOpenCreateShare={() => setCreateOpen(true)}
        />
      )}

      <CreateShareModal
        open={createOpen}
        entries={entries}
        onCreateShare={handleCreateShare}
        onClose={() => setCreateOpen(false)}
      />

      <QrPreviewModal
        share={previewShare}
        onRevoke={handleRevokeOne}
        onClose={() => setPreviewShare(null)}
      />

      <ConfirmDialog
        open={confirmAll}
        title="Revoke All Active QR Passes?"
        message="This will immediately invalidate every active QR code you have shared."
        confirmLabel="Revoke All"
        busy={revokingAll}
        onConfirm={handleRevokeAll}
        onCancel={() => setConfirmAll(false)}
      />
    </div>
  );
}
