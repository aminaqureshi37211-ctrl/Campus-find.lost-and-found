import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, LayoutDashboard, Search } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import Footer from '../components/layout/Footer';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { currentUser } = useAuth();
  const dashboardPath = currentUser?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <div className="landing">
      <PublicNavbar />
      <main id="main-content" className="not-found">
        <div className="container">
          <div className="not-found-card">
            <span className="not-found-art" aria-hidden="true">
              <Search size={46} />
              <span className="not-found-code">404</span>
            </span>
            <span className="eyebrow">Page not found</span>
            <h1>This page has wandered off campus.</h1>
            <p>
              The link may be broken, or the page may have been moved. Let’s get you back to
              somewhere useful.
            </p>
            <div className="not-found-actions">
              <Link to="/" className="btn btn-primary btn-lg">
                <ArrowLeft size={18} />
                Back to welcome page
              </Link>
              {currentUser ? (
                <Link to={dashboardPath} className="btn btn-outline btn-lg">
                  <LayoutDashboard size={18} />
                  Open dashboard
                </Link>
              ) : (
                <Link to="/found" className="btn btn-outline btn-lg">
                  <Compass size={18} />
                  Browse found items
                </Link>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
