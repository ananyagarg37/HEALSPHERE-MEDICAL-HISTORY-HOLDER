import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { DashboardPage } from './pages/DashboardPage';
import { EntriesPage } from './pages/EntriesPage';
import { SharePage } from './pages/SharePage';
import { ProfilePage } from './pages/ProfilePage';
import { SharedViewerPage } from './pages/SharedViewerPage';
import { AuthPage } from './pages/AuthPage';

function ProtectedShell({ children }) {
  const { user, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-600">
        Unlocking HealSphere encrypted vault...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader onOpenMenu={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
           </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public doctor/clinic QR code destination — no login required */}
        <Route path="/shared/:token" element={<SharedViewerPage />} />
        <Route path="/auth" element={<AuthPage />} />

        {/* Default opening page is the Patient Dashboard */}
        <Route
          path="/"
          element={
            <ProtectedShell>
              <DashboardPage />
            </ProtectedShell>
          }
        />
        <Route
          path="/entries"
          element={
            <ProtectedShell>
              <EntriesPage />
            </ProtectedShell>
          }
        />
        <Route
          path="/share"
          element={
            <ProtectedShell>
              <SharePage />
            </ProtectedShell>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedShell>
              <ProfilePage />
            </ProtectedShell>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
