import { Link, useLocation } from 'react-router-dom';
import { Bell, Menu, PackagePlus, PlusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { getInitials } from '../../utils/helpers';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/lost': 'Lost Items',
  '/found': 'Found Items',
  '/report/lost': 'Report a Lost Item',
  '/report/found': 'Report a Found Item',
  '/claims': 'My Claims',
  '/notifications': 'Notifications',
  '/profile': 'My Profile',
};

function getPageTitle(pathname) {
  if (pathname.startsWith('/items/')) return 'Item Details';
  if (pathname.startsWith('/edit-item/')) return 'Edit Report';
  return PAGE_TITLES[pathname] || 'CampusFind';
}

export default function Topbar({ onMenuClick }) {
  const { currentUser } = useAuth();
  const { unreadCount } = useData();
  const { pathname } = useLocation();
  const firstName = currentUser?.fullName?.split(' ')[0] || 'Student';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn topbar-menu"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={21} />
        </button>
        <div className="topbar-heading">
          <span>CampusFind Portal</span>
          <strong>{getPageTitle(pathname)}</strong>
        </div>
      </div>

      <div className="topbar-actions">
        <Link to="/report/lost" className="btn btn-outline btn-sm topbar-quick">
          <PlusCircle size={16} />
          Report lost
        </Link>
        <Link to="/report/found" className="btn btn-primary btn-sm topbar-quick">
          <PackagePlus size={16} />
          Report found
        </Link>

        <Link
          to="/notifications"
          className="icon-btn topbar-bell"
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        >
          <Bell size={19} />
          {unreadCount > 0 && <span className="notif-dot">{unreadCount > 9 ? '9+' : unreadCount}</span>}
        </Link>

        <Link to="/profile" className="topbar-profile" aria-label="Open my profile">
          <span className="avatar" aria-hidden="true">
            {getInitials(currentUser?.fullName)}
          </span>
          <span className="topbar-profile-copy">
            <strong>{firstName}</strong>
            <small>Student</small>
          </span>
        </Link>
      </div>
    </header>
  );
}
