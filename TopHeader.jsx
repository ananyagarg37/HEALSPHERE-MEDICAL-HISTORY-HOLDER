import { Database, Lock, LogOut, Menu, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function TopHeader({ onOpenMenu }) {
  const { user, health, logout } = useAuth();
  const navigate = useNavigate();

  const dbLabel =
    health?.database?.mode === 'atlas'
      ? 'MongoDB Atlas Connected'
      : health?.database?.mode === 'local-memory'
      ? 'MongoDB Sandbox Active'
      : 'Encrypted Local Vault';

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <Lock className="h-3 w-3" />
              AES-256-GCM Encrypted
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
              <Database className="h-3 w-3 text-teal-600" />
              {dbLabel}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {user?.isDemoAccount && (
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/auth?mode=register');
              }}
              className="hidden items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 sm:inline-flex"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Create Your Own Vault
            </button>
          )}

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'P'}
            </div>
            <div className="hidden text-left md:block">
              <p className="text-xs font-semibold leading-tight text-slate-800">{user?.name}</p>
              <p className="text-[11px] leading-tight text-slate-500">
                {user?.isDemoAccount ? 'Demo Patient Session' : user?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/auth');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}