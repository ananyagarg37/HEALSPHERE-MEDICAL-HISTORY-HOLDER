import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Ban, Check, Copy, ExternalLink, X } from 'lucide-react';
import { CategoryBadge } from '../common/CategoryBadge';
import { formatRemainingTime } from '../../utils/categories';

export function QrPreviewModal({ share, onRevoke, onClose }) {
  const [copied, setCopied] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!share) return undefined;
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [share]);

  if (!share) return null;

  const shareUrl = `${window.location.origin}/shared/${share.token}`;
  const isExpired = !share.revoked && new Date(share.expiresAt).getTime() <= Date.now();
  const isActive = !share.revoked && !isExpired;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">{share.recipientName}</h3>
            <p className="text-xs text-slate-500">{share.purpose}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/80 p-6">
          <div className={`rounded-2xl bg-white p-4 shadow-sm ${!isActive ? 'opacity-40 grayscale' : ''}`}>
            <QRCodeSVG value={shareUrl} size={190} level="M" includeMargin />
          </div>
          <div className="mt-4 text-center">
            {isActive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                Active • {formatRemainingTime(share.expiresAt)}
              </span>
            ) : share.revoked ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                <Ban className="h-3.5 w-3.5" />
                Access Revoked
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Pass Expired</span>
            )}
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Authorized Categories</p>
          <div className="flex flex-wrap gap-1.5">
            {share.allowedCategories.map((c) => <CategoryBadge key={c} category={c} short />)}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <input type="text" readOnly value={shareUrl} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 outline-none" />
          <button type="button" onClick={handleCopy} className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <a href={`/shared/${share.token}`} target="_blank" rel="noreferrer" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700">
            <ExternalLink className="h-3.5 w-3.5" />
            Open Shared View
          </a>
          {isActive && (
            <button type="button" onClick={() => onRevoke(share)} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white">
              <Ban className="h-3.5 w-3.5" />
              Revoke Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
}