import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  PackagePlus,
  PackageSearch,
  PlusCircle,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { joinClasses } from '../../utils/helpers';
import Logo from '../ui/Logo';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Browse',
    items: [
      { to: '/lost', label: 'Lost Items', icon: PackageSearch },
      { to: '/found', label: 'Found Items', icon: PackageCheck },
    ],
  },
  {
    label: 'Reports',
    items: [
      { to: '/report/lost', label: 'Report Lost Item', icon: PlusCircle },
      { to: '/report/found', label: 'Report Found Item', icon: PackagePlus },
      { to: '/claims', label: 'My Claims', icon: ClipboardList },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/notifications', label: 'Notifications', icon: Bell, badgeKey: 'unread' },
      { to: '/profile', label: 'My Profile', icon: UserRound },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  const { unreadCount } = useData();
  const { addToast } = useToast();
  const navigate = useNavigate();

  function handleLogout() {
    onClose?.();
    logout();
    addToast('You have been logged out. See you soon!', 'info');
    navigate('/', { replace: true });
  }

  return (
    <aside className={joinClasses('sidebar', open && 'is-open')} aria-label="Portal navigation">
      <div className="sidebar-head">
        <Logo variant="light" to="/dashboard" />
      </div>

      <nav className="sidebar-nav">
        {NAV_GROUPS.map((group) => (
          <div className="side-group" key={group.label}>
            <span className="side-group-label">{group.label}</span>
            {group.items.map((item) => {
              const Icon = item.icon;
              const badge = item.badgeKey === 'unread' && unreadCount > 0 ? unreadCount : null;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) => joinClasses('side-link', isActive && 'is-active')}
                >
                  <Icon size={19} aria-hidden="true" />
                  <span>{item.label}</span>
                  {badge && <span className="side-badge">{badge > 9 ? '9+' : badge}</span>}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="sidebar-help">
          <span className="sidebar-help-icon" aria-hidden="true">
            <PackagePlus size={18} />
          </span>
          <strong>Found something?</strong>
          <p>Help a classmate get it back.</p>
          <NavLink to="/report/found" className="btn btn-accent btn-sm btn-block" onClick={onClose}>
            Report a found item
          </NavLink>
        </div>

        <button type="button" className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={18} aria-hidden="true" />
          Log out
        </button>
      </div>
    </aside>
  );
}
