import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Ban, Clock, Droplets, PhoneCall, ShieldAlert, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { CategoryBadge } from '../components/common/CategoryBadge';
import { formatDate, formatRemainingTime } from '../utils/categories';

/**
 * ============================================================================
 * Public Doctor / Clinic QR Viewer (`/shared/:token`)
 * ============================================================================
 * Opened when a doctor scans the patient's QR code or clicks "Open Shared View".
 * No login required — strictly verified by the server against revocation & expiry.
 * Displays ONLY the categories/records authorized by the patient.
 * ============================================================================
 */
export function SharedViewerPage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [errorState, setErrorState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.getPublicShare(token);
        if (active) setData(res);
      } catch (err) {
        if (active) {
          setErrorState({
            code: err.code || 'ERROR',
            message: err.message,
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="rounded-2xl border border-slate-200 bg-white px-8 py-6 text-sm font-medium text-slate-600 shadow-sm">
          Verifying HealSphere encrypted pass...
        </div>
      </div>
    );
  }

  if (errorState) {
    const isRevoked = errorState.code === 'REVOKED';
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            {isRevoked ? <Ban className="h-7 w-7" /> : <ShieldAlert className="h-7 w-7" />}
          </div>
          <h1 className="mt-4 font-display text-xl font-extrabold text-slate-900">
            {isRevoked ? 'Access Revoked by Patient' : 'QR Access Unavailable'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{errorState.message}</p>
          <p className="mt-4 text-xs text-slate-400">
            Ask the patient to generate a fresh time-limited HealSphere QR code if consultation is still ongoing.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Return to HealSphere
          </Link>
        </div>
      </div>
    );
  }

  const { share, patient, entries } = data;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Verified Pass Banner */}
        <header className="rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-700 to-teal-600 p-6 text-white shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-teal-100" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-100">
                  HealSphere Verified Medical Pass
                </p>
                <h1 className="font-display text-xl font-extrabold">{patient.name}</h1>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5" />
              <span className="tabular-nums">{formatRemainingTime(share.expiresAt)}</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/20 pt-3 text-xs text-teal-50">
            <span>Shared with: <strong>{share.recipientName}</strong></span>
            <span>•</span>
            <span>Purpose: {share.purpose}</span>
          </div>
        </header>

        {/* Patient Emergency Card */}
        <section className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-400">Blood Group</p>
            <p className="mt-1 inline-flex items-center gap-1 font-display text-lg font-extrabold text-rose-600">
              <Droplets className="h-4 w-4" />
              {patient.bloodGroup || 'Unknown'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-400">Date of Birth / Gender</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {patient.dateOfBirth || 'Not shared'} {patient.gender ? `• ${patient.gender}` : ''}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-slate-400">Emergency Contact</p>
            {patient.emergencyContact?.name ? (
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-800">
                <PhoneCall className="h-3.5 w-3.5 text-teal-600" />
                {patient.emergencyContact.name} ({patient.emergencyContact.phone})
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-400">Not included in this pass</p>
            )}
          </div>
        </section>

        {/* Authorized Categories */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Patient Authorized Scope:</span>
          {share.allowedCategories.map((cat) => (
            <CategoryBadge key={cat} category={cat} />
          ))}
        </div>

        {/* Shared Records */}
        <section className="space-y-3">
          {entries.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No records present inside the authorized categories.
            </div>
          ) : (
            entries.map((entry) => {
              const d = entry.details || {};
              return (
                <article
                  key={entry.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CategoryBadge category={entry.category} short />
                      <h2 className="font-display text-base font-bold text-slate-900">
                        {entry.title}
                      </h2>
                    </div>
                    <span className="text-xs text-slate-400">{formatDate(entry.recordDate)}</span>
                  </div>

                  <div className="mt-2.5 space-y-1 text-xs text-slate-600">
                    {d.severity && <p><strong>Severity:</strong> {d.severity}</p>}
                    {d.reaction && <p><strong>Reaction:</strong> {d.reaction}</p>}
                    {d.dosage && (
                      <p>
                        <strong>Dosage:</strong> {d.dosage} {d.frequency ? `• ${d.frequency}` : ''}
                      </p>
                    )}
                    {d.reportSummary && (
                      <p className="rounded-lg bg-sky-50 p-2 text-slate-700">{d.reportSummary}</p>
                    )}
                    {d.description && <p>{d.description}</p>}
                    {d.facilityName && (
                      <p className="pt-1 text-[11px] text-slate-400">Facility: {d.facilityName}</p>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}