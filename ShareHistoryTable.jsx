import { useEffect, useState } from 'react';
import { Ban, Clock, Eye, QrCode, ShieldOff } from 'lucide-react';
import { CategoryBadge } from '../common/CategoryBadge';
import { formatDateTime, formatRemainingTime } from '../../utils/categories';

export function ShareHistoryTable({
  shares,
  onInspectQr,
  onRevokeOne,
  onRevokeAll,
  onOpenCreateShare,
  revokingId,
}) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeCount = (shares || []).filter(
    (s) => !s.revoked && new Date(s.expiresAt).getTime() > Date.now()
  ).length;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-base font-bold text-slate-900">QR Sharing History & Access Control</h2>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">{activeCount} Active</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">Track everyone who holds your QR pass and revoke one or all permissions instantaneously.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeCount > 0 && (
            <button type="button" onClick={onRevokeAll} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white">
              <ShieldOff className="h-3.5 w-3.5" />
              Revoke All ({activeCount})
            </button>
          )}
          <button type="button" onClick={onOpenCreateShare} className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-teal-700">
            <QrCode className="h-3.5 w-3.5" />
            New Share QR
          </button>
        </div>
      </div>

      {!shares || shares.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <QrCode className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-600">No QR passes created yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-3">Shared With</th>
                <th className="px-4 py-3">Allowed Information</th>
                <th className="px-4 py-3">Status & Timer</th>
                <th className="px-4 py-3">Scans</th>
                <th className="px-6 py-3 text-right">Access Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shares.map((share) => {
                const isExpired = !share.revoked && new Date(share.expiresAt).getTime() <= Date.now();
                const isActive = !share.revoked && !isExpired;

                return (
                  <tr key={share.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{share.recipientName}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{share.purpose || 'Consultation'} • Created {formatDateTime(share.createdAt)}</p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {share.allowedCategories.map((cat) => (
                          <CategoryBadge key={cat} category={cat} short />
                        ))}
                      </div>
                      {share.selectedEntryIds?.length > 0 && (
                        <p className="mt-1 text-[11px] text-slate-400">{share.selectedEntryIds.length} specific record(s) selected</p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {isActive && (
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                          <span className="tabular-nums">Active • {formatRemainingTime(share.expiresAt)}</span>
                        </div>
                      )}
                      {share.revoked && (
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                            <Ban className="h-3 w-3" />
                            Revoked
                          </span>
                          <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(share.revokedAt)}</p>
                        </div>
                      )}
                      {isExpired && (
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            <Clock className="h-3 w-3" />
                            Expired
                          </span>
                          <p className="mt-1 text-[11px] text-slate-400">Ended {formatDateTime(share.expiresAt)}</p>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      <p className="font-semibold tabular-nums text-slate-800">{share.accessCount} scan{share.accessCount === 1 ? '' : 's'}</p>
                      <p className="text-[11px] text-slate-400">{share.lastAccessedAt ? formatDateTime(share.lastAccessedAt) : 'Not scanned yet'}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button type="button" onClick={() => onInspectQr(share)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                          <Eye className="h-3.5 w-3.5" />
                          QR / Link
                        </button>
                        {isActive && (
                          <button type="button" disabled={revokingId === share.id} onClick={() => onRevokeOne(share)} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white disabled:opacity-50">
                            <Ban className="h-3.5 w-3.5" />
                            {revokingId === share.id ? 'Revoking...' : 'Revoke'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}