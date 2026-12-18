import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, LogIn, Menu, UserPlus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../ui/Logo';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Lost Items', to: '/lost' },
  { label: 'Found Items', to: '/found' },
  { label: 'How it works', to: '/#how-it-works' },
];

export default function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { currentUser } = useAuth();
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  const dashboardPath = currentUser?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <header className="public-nav">
      <div className="container public-nav-inner">
        <Logo to="/" />

        <nav className="public-nav-links" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={location.pathname === link.to ? 'is-current' : ''}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="public-nav-actions">
          {currentUser ? (
            <Link to={dashboardPath} className="btn btn-primary btn-sm">
              <LayoutDashboard size={16} />
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                <LogIn size={16} />
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <UserPlus size={16} />
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="icon-btn public-nav-toggle"
          onClick={() => setMenuOpen((value) => !value)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {menuOpen && (
        <div className="public-nav-mobile">
          <nav aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="public-nav-mobile-actions">
            {currentUser ? (
              <Link to={dashboardPath} className="btn btn-primary btn-block">
                <LayoutDashboard size={17} />
                Open dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-block">
                  <LogIn size={17} />
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary btn-block">
                  <UserPlus size={17} />
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
