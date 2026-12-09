import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CalendarHeart, LogOut, Menu, PanelLeft, User, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPathForRole } from '../../context/AuthContext';

export default function Navbar({ hasSidebar = false, onToggleSidebar }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath = user ? getDashboardPathForRole(user.role) : '/patient-dashboard';
  const isDoctor = user?.role === 'doctor';

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="site-navbar">
      <nav className="navbar-inner" aria-label="Main navigation">
        <div className="navbar-left">
          {hasSidebar && (
            <button
              type="button"
              className="sidebar-toggle-btn"
              aria-label="Toggle workspace menu"
              onClick={onToggleSidebar}
            >
              <PanelLeft size={19} />
            </button>
          )}
          <Link to="/" className="brand-link" onClick={() => setMobileOpen(false)}>
            <span className="brand-mark">
              <CalendarHeart size={20} />
            </span>
            <span>MediScheduler</span>
          </Link>
        </div>

        {!hasSidebar && (
          <ul className={`nav-links-list ${mobileOpen ? 'open' : ''}`}>
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                Home
              </NavLink>
            </li>

            {isAuthenticated && (
              <>
                <li>
                  <NavLink
                    to={dashboardPath}
                    className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    Dashboard
                  </NavLink>
                </li>
                {!isDoctor && (
                  <li>
                    <NavLink
                      to="/book-appointment"
                      className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
                      onClick={() => setMobileOpen(false)}
                    >
                      Book Appointment
                    </NavLink>
                  </li>
                )}
                <li>
                  <NavLink
                    to="/appointments"
                    className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    Appointments
                  </NavLink>
                </li>
              </>
            )}

            <li>
              <NavLink
                to="/reviews"
                className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                {isAuthenticated ? 'Doctor Reviews' : 'Doctors & Reviews'}
              </NavLink>
            </li>
          </ul>
        )}

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="btn btn-secondary btn-sm nav-user-pill">
                <User size={15} />
                <span>{user.name}</span>
              </Link>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                <LogOut size={15} />
                <span className="hide-xs">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}

          {!hasSidebar && (
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
