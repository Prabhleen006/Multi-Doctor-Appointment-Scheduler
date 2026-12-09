import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import ToastContainer from '../common/ToastContainer';

const WORKSPACE_PREFIXES = [
  '/patient-dashboard',
  '/doctor-dashboard',
  '/admin-dashboard',
  '/book-appointment',
  '/appointments',
  '/profile'
];

export default function AppLayout() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isWorkspaceRoute =
    isAuthenticated && WORKSPACE_PREFIXES.some((prefix) => location.pathname.startsWith(prefix));

  return (
    <div className="app-shell">
      <Navbar
        hasSidebar={isWorkspaceRoute}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />

      {isWorkspaceRoute ? (
        <div className="workspace-shell">
          <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="workspace-main">
            <div key={location.pathname} className="page-transition">
              <Outlet />
            </div>
          </main>
        </div>
      ) : (
        <main className="app-main">
          <div key={location.pathname} className="page-transition">
            <Outlet />
          </div>
        </main>
      )}

      {!isWorkspaceRoute && <Footer />}
      <ToastContainer />
    </div>
  );
}
