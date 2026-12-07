import { NavLink } from 'react-router-dom';
import { ClipboardList, LayoutDashboard, QrCode, ShieldCheck, UserCircle2, X } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/entries', label: 'Medical Entries', icon: ClipboardList },
  { to: '/share', label: 'Share via QR', icon: QrCode },
  { to: '/profile', label: 'User Info & Privacy', icon: UserCircle2 },
];

export function Sidebar({ mobileOpen, onClose }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/20'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const content = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6">
      <div>
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-md shadow-teal-600/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                HealSphere
              </span>
              <p className="text-[11px] font-medium text-teal-700">Medical Data Vault</p>
            </div>
          </div>
          {mobileOpen && (
            <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="mt-8 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.end} onClick={onClose} className={linkClass}>
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="rounded-2xl border border-teal-100 bg-teal-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-teal-900">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          <span>Zero-Trust Patient Control</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-teal-800/80">
          Only categories you approve appear in your QR codes. Revoke one or all shares at any moment.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-200/80 bg-white lg:block">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
          <aside className="relative z-10 w-72 max-w-full border-r border-slate-200 bg-white shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}