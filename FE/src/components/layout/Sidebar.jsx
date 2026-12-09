import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  CalendarPlus,
  Home,
  LayoutDashboard,
  LogOut,
  Star,
  UserCircle,
  X
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPathForRole } from '../../context/AuthContext';

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const dashboardPath = getDashboardPathForRole(user.role);
  const isDoctor = user.role === 'doctor';

  const navItems = [
    { to: dashboardPath, label: 'Dashboard', icon: LayoutDashboard },
    ...(!isDoctor ? [{ to: '/book-appointment', label: 'Book Appointment', icon: CalendarPlus }] : []),
    { to: '/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/reviews', label: 'Doctor Reviews', icon: Star },
    { to: '/profile', label: 'My Profile', icon: UserCircle },
    { to: '/', label: 'Public Home', icon: Home, end: true }
  ];

  const handleLogout = async () => {
    onClose?.();
    await logout();
    navigate('/login');
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <aside
        className={`workspace-sidebar ${mobileOpen ? 'open' : ''}`}
        aria-label="Workspace navigation"
      >
        <div className="sidebar-mobile-head">
          <span>Navigation</span>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-user-card">
          <div className="sidebar-avatar">
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="sidebar-user-meta">
            <strong>{user.name}</strong>
            <span>{user.role}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="sidebar-logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
