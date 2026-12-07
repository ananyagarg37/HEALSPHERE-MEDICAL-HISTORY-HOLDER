import { useEffect, useState } from 'react';
import { CheckCircle2, Database, Lock, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

/**
 * User Info & Privacy Dashboard
 * Manages patient identity, vitals, emergency contact, and displays live
 * MongoDB Atlas & AES-256-GCM encryption status.
 */
export function ProfilePage() {
  const { user, setUser, health } = useAuth();
  const [form, setForm] = useState({
    name: '',
    bloodGroup: 'O+',
    dateOfBirth: '',
    gender: '',
    heightCm: '',
    weightKg: '',
    primaryPhysician: '',
    phone: '',
    address: '',
    insuranceProvider: '',
    insuranceId: '',
    emergencyName: '',
    emergencyRelation: '',
    emergencyPhone: '',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      bloodGroup: user.bloodGroup || 'O+',
      dateOfBirth: user.dateOfBirth || '',
      gender: user.gender || '',
      heightCm: user.heightCm || '',
      weightKg: user.weightKg || '',
      primaryPhysician: user.primaryPhysician || '',
      phone: user.phone || '',
      address: user.address || '',
      insuranceProvider: user.insuranceProvider || '',
      insuranceId: user.insuranceId || '',
      emergencyName: user.emergencyContact?.name || '',
      emergencyRelation: user.emergencyContact?.relation || '',
      emergencyPhone: user.emergencyContact?.phone || '',
    });
  }, [user]);

  const setField = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const { user: updated } = await api.updateProfile({
        name: form.name,
        bloodGroup: form.bloodGroup,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        heightCm: form.heightCm,
        weightKg: form.weightKg,
        primaryPhysician: form.primaryPhysician,
        phone: form.phone,
        address: form.address,
        insuranceProvider: form.insuranceProvider,
        insuranceId: form.insuranceId,
        emergencyContact: {
          name: form.emergencyName,
          relation: form.emergencyRelation,
          phone: form.emergencyPhone,
        },
      });
      setUser(updated);
      setSavedMsg('Profile encrypted and saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          User Info & Data Control
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Maintain your emergency medical profile and inspect how HealSphere protects confidential data.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-2"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Patient Identity & Emergency Details
            </h2>
            {savedMsg && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                {savedMsg}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Blood Group</label>
              <select
                value={form.bloodGroup}
                onChange={(e) => setField('bloodGroup', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Date of Birth
              </label>
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setField('dateOfBirth', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Gender</label>
              <input
                type="text"
                value={form.gender}
                onChange={(e) => setField('gender', e.target.value)}
                placeholder="Female / Male / Non-binary"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Height (cm)</label>
              <input
                type="text"
                value={form.heightCm}
                onChange={(e) => setField('heightCm', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Weight (kg)</label>
              <input
                type="text"
                value={form.weightKg}
                onChange={(e) => setField('weightKg', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Primary Care Physician
            </label>
            <input
              type="text"
              value={form.primaryPhysician}
              onChange={(e) => setField('primaryPhysician', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
            />
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-bold text-teal-800">
              <Lock className="h-3.5 w-3.5" />
              Confidential Fields (AES-256-GCM Encrypted at Rest)
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setField('address', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Insurance Provider
                </label>
                <input
                  type="text"
                  value={form.insuranceProvider}
                  onChange={(e) => setField('insuranceProvider', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Policy / Member ID
                </label>
                <input
                  type="text"
                  value={form.insuranceId}
                  onChange={(e) => setField('insuranceId', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Emergency Contact Name
                </label>
                <input
                  type="text"
                  value={form.emergencyName}
                  onChange={(e) => setField('emergencyName', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Relationship
                </label>
                <input
                  type="text"
                  value={form.emergencyRelation}
                  onChange={(e) => setField('emergencyRelation', e.target.value)}
                  placeholder="e.g., Spouse"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Emergency Contact Phone
                </label>
                <input
                  type="text"
                  value={form.emergencyPhone}
                  onChange={(e) => setField('emergencyPhone', e.target.value)}
                  placeholder="+91 ..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Encrypting...' : 'Save Profile'}
            </button>
          </div>
        </form>

        {/* Security & MongoDB Atlas Card */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Database className="h-4 w-4 text-teal-600" />
              <span>Database & MongoDB Atlas</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              <strong>Current Mode:</strong>{' '}
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">
                {health?.database?.mode || 'checking...'}
              </span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              To attach your live <strong>MongoDB Atlas</strong> cluster, paste your connection string into{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">server/.env</code> as{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">MONGODB_URI</code> and restart the server.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              <span>Confidential Data Safeguards</span>
            </div>
            <ul className="mt-2.5 space-y-2 text-xs text-emerald-900/85">
              <li>• Passwords hashed with bcryptjs (10 salt rounds)</li>
              <li>• Clinical titles, notes & emergency contacts encrypted with AES-256-GCM</li>
              <li>• QR codes embed 192-bit random tokens — never database IDs</li>
              <li>• Private patient notes are automatically stripped on public QR views</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
