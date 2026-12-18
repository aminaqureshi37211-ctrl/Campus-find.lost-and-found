import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  PackageCheck,
  PackagePlus,
  PackageSearch,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import ItemCard from '../components/ui/ItemCard';
import StatusBadge, { getAvailability } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import {
  formatItemDate,
  formatLongDate,
  formatRelative,
  getGreeting,
  getInitials,
} from '../utils/helpers';
import { getItemImage } from '../utils/itemImages';

const QUICK_ACTIONS = [
  {
    to: '/report/lost',
    icon: PlusCircle,
    tone: 'sky',
    title: 'Report a lost item',
    text: 'Tell the campus what went missing.',
  },
  {
    to: '/report/found',
    icon: PackagePlus,
    tone: 'orange',
    title: 'Report a found item',
    text: 'Help an item get back to its owner.',
  },
  {
    to: '/found',
    icon: Search,
    tone: 'navy',
    title: 'Browse found items',
    text: 'Search the latest found listings.',
  },
  {
    to: '/claims',
    icon: ClipboardList,
    tone: 'green',
    title: 'Track my claims',
    text: 'Check the status of your requests.',
  },
];

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const { items, claims } = useData();

  const firstName = currentUser?.fullName?.split(' ')[0] || 'Student';

  const lostItems = items.filter((item) => item.type === 'lost');
  const foundItems = items.filter((item) => item.type === 'found');
  const lostActive = lostItems.filter((item) => item.status === 'active').length;
  const foundActive = foundItems.filter((item) => item.status === 'active' && getAvailability(item, claims) === 'available').length;

  const myItems = items.filter((item) => item.reporterId === currentUser?.id);
  const myActiveReports = myItems
    .filter((item) => item.status === 'active')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const myClaims = claims.filter((claim) => claim.claimantId === currentUser?.id);
  const pendingClaims = myClaims.filter((claim) => claim.status === 'pending').length;
  const approvedClaims = myClaims.filter((claim) => claim.status === 'approved').length;

  const recentListings = [...items]
    .filter((item) => item.status === 'active')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  const summary = `${myActiveReports.length === 0 ? 'You have no active reports right now' : `You have ${myActiveReports.length} active report${myActiveReports.length === 1 ? '' : 's'}`}, ${
    pendingClaims > 0
      ? `${pendingClaims} claim${pendingClaims === 1 ? '' : 's'} awaiting review`
      : 'no claims awaiting review'
  }, and ${approvedClaims} approved claim${approvedClaims === 1 ? '' : 's'}.`;

  const stats = [
    {
      label: 'Total lost items',
      value: lostItems.length,
      hint: `${lostActive} still missing`,
      icon: PackageSearch,
      tone: 'orange',
      to: '/lost',
    },
    {
      label: 'Total found items',
      value: foundItems.length,
      hint: `${foundActive} available to claim`,
      icon: PackageCheck,
      tone: 'sky',
      to: '/found',
    },
    {
      label: 'My active reports',
      value: myActiveReports.length,
      hint: `${myItems.length} report${myItems.length === 1 ? '' : 's'} in total`,
      icon: ClipboardList,
      tone: 'navy',
      to: '/profile',
    },
    {
      label: 'Pending claims',
      value: pendingClaims,
      hint: `${approvedClaims} approved`,
      icon: ShieldCheck,
      tone: 'green',
      to: '/claims',
    },
  ];

  return (
    <div className="page-stack">
      <section className="dash-hero">
        <span className="dash-hero-orb dash-hero-orb-one" aria-hidden="true" />
        <span className="dash-hero-orb dash-hero-orb-two" aria-hidden="true" />
        <div className="dash-hero-copy">
          <span className="dash-date">
            <Sparkles size={14} aria-hidden="true" />
            {formatLongDate()}
          </span>
          <h1>
            {getGreeting()}, {firstName}
          </h1>
          <p>{summary}</p>
          <div className="dash-hero-actions">
            <Link to="/report/lost" className="btn btn-accent">
              <PlusCircle size={17} />
              Report a lost item
            </Link>
            <Link to="/report/found" className="btn btn-ghost-light">
              <PackagePlus size={17} />
              Report a found item
            </Link>
          </div>
        </div>
        <div className="dash-hero-art" aria-hidden="true">
          <div className="dash-hero-badge">
            <span className="dash-hero-badge-icon">
              <ShieldCheck size={22} />
            </span>
            <div>
              <strong>Safe, reviewed claims</strong>
              <small>Every handover is checked by a campus admin.</small>
            </div>
          </div>
          <div className="dash-hero-ring">
            <span>
              <strong>{items.filter((item) => item.status === 'resolved').length}</strong>
              <small>reunited</small>
            </span>
          </div>
        </div>
      </section>

      <section className="stats-grid" aria-label="Portal summary">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} to={stat.to} className="stat-card">
              <span className={`stat-icon stat-icon-${stat.tone}`} aria-hidden="true">
                <Icon size={21} />
              </span>
              <span className="stat-label">{stat.label}</span>
              <strong className="stat-value">{stat.value}</strong>
              <span className="stat-hint">
                {stat.hint}
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </section>

      <section aria-labelledby="quick-actions-title">
        <div className="section-title-row">
          <h2 id="quick-actions-title">Quick actions</h2>
          <span>Shortcuts to the things you do most</span>
        </div>
        <div className="quick-actions">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.to} to={action.to} className="quick-action-card">
                <span className={`quick-action-icon quick-action-${action.tone}`} aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span className="quick-action-copy">
                  <strong>{action.title}</strong>
                  <small>{action.text}</small>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="dash-columns">
        <div className="dash-main-col">
          <div className="section-title-row">
            <h2>Recent listings</h2>
            <Link to="/found" className="text-link">
              View all listings <ArrowRight size={15} />
            </Link>
          </div>

          <div className="items-grid items-grid-dashboard">
            {recentListings.map((item) => (
              <ItemCard key={item.id} item={item} claims={claims} />
            ))}
          </div>
        </div>

        <aside className="dash-side-col" aria-label="My active reports">
          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>My active reports</h2>
                <p>Items you reported that are still open.</p>
              </div>
              <span className="count-chip">{myActiveReports.length}</span>
            </div>

            {myActiveReports.length > 0 ? (
              <div className="report-list">
                {myActiveReports.slice(0, 3).map((item) => (
                  <Link key={item.id} to={`/items/${item.id}`} className="report-row">
                    <img src={getItemImage(item)} alt="" className="report-thumb" />
                    <span className="report-row-copy">
                      <strong>{item.name}</strong>
                      <small>
                        {item.type === 'lost' ? 'Lost' : 'Found'} · {item.location} ·{' '}
                        {formatItemDate(item.date)}
                      </small>
                      <span className="report-row-meta">
                        <StatusBadge status={getAvailability(item, claims)} />
                        <small>Updated {formatRelative(item.updatedAt)}</small>
                      </span>
                    </span>
                    <ArrowUpRight size={17} aria-hidden="true" className="report-row-arrow" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mini-empty">
                <span className="mini-empty-icon" aria-hidden="true">
                  <ClipboardList size={22} />
                </span>
                <strong>No active reports</strong>
                <p>When you report a lost or found item, it will appear here.</p>
                <Link to="/report/lost" className="btn btn-outline btn-sm">
                  Report an item
                </Link>
              </div>
            )}

            <Link to="/profile" className="panel-link">
              Manage my reports <ArrowRight size={15} />
            </Link>
          </div>

          <div className="tip-card">
            <span className="tip-avatar" aria-hidden="true">
              {getInitials(currentUser?.fullName)}
            </span>
            <div>
              <strong>Quick tip for faster returns</strong>
              <p>
                Add a specific detail only the owner would know, like a sticker, scratch or what is
                inside. It makes claim verification much easier.
              </p>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
