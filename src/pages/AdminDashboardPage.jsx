import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  ExternalLink,
  Eye,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  PackageCheck,
  PackageSearch,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge, { getAvailability } from '../components/ui/StatusBadge';
import Logo from '../components/ui/Logo';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, LOCATIONS } from '../utils/constants';
import {
  formatItemDate,
  formatLongDate,
  formatRelative,
  getGreeting,
  getInitials,
} from '../utils/helpers';
import { getItemImage } from '../utils/itemImages';

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'claims', label: 'Claim Requests', icon: ClipboardCheck },
  { key: 'listings', label: 'Manage Listings', icon: PackageSearch },
];

const CLAIM_FILTERS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All requests' },
];

export default function AdminDashboardPage() {
  const { currentUser, users, logout } = useAuth();
  const {
    items,
    claims,
    pendingClaimsCount,
    updateItem,
    deleteItem,
    reviewClaim,
    resetDemoData,
  } = useData();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const activeTab = TABS.some((tab) => tab.key === tabParam) ? tabParam : 'overview';

  const [navOpen, setNavOpen] = useState(false);
  const [claimFilter, setClaimFilter] = useState('pending');
  const [notes, setNotes] = useState({});
  const [previewItemId, setPreviewItemId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const adminName = currentUser?.fullName || 'Admin';
  const firstName = adminName.split(' ')[0];

  const claimsDetailed = useMemo(
    () =>
      claims
        .map((claim) => ({ claim, item: items.find((item) => item.id === claim.itemId) }))
        .filter((entry) => Boolean(entry.item))
        .sort((a, b) => new Date(b.claim.createdAt).getTime() - new Date(a.claim.createdAt).getTime()),
    [claims, items],
  );

  const pendingClaims = claimsDetailed.filter(({ claim }) => claim.status === 'pending');

  const claimCounts = {
    all: claimsDetailed.length,
    pending: pendingClaims.length,
    approved: claimsDetailed.filter(({ claim }) => claim.status === 'approved').length,
    rejected: claimsDetailed.filter(({ claim }) => claim.status === 'rejected').length,
  };

  const visibleClaims =
    claimFilter === 'all'
      ? claimsDetailed
      : claimsDetailed.filter(({ claim }) => claim.status === claimFilter);

  const lostCount = items.filter((item) => item.type === 'lost').length;
  const foundCount = items.filter((item) => item.type === 'found').length;
  const activeCount = items.filter((item) => item.status === 'active').length;
  const returnedCount = items.filter((item) => item.status === 'resolved').length;
  const studentCount = users.filter((user) => user.role === 'student').length;
  const returnRate = items.length > 0 ? Math.round((returnedCount / items.length) * 100) : 0;

  const hasListingFilters = search.trim() !== '' || typeFilter !== 'all' || statusFilter !== 'all';

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items
      .filter((item) => {
        if (!query) return true;
        return (
          item.name.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.reporterName.toLowerCase().includes(query) ||
          item.location.toLowerCase().includes(query)
        );
      })
      .filter((item) => typeFilter === 'all' || item.type === typeFilter)
      .filter((item) => statusFilter === 'all' || item.status === statusFilter)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [items, search, typeFilter, statusFilter]);

  const previewItem = previewItemId ? items.find((item) => item.id === previewItemId) : null;
  const previewClaims = previewItem
    ? claims.filter((claim) => claim.itemId === previewItem.id)
    : [];
  const recentListings = [...items]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  function selectTab(tab) {
    const nextParams = new URLSearchParams(searchParams);
    if (tab === 'overview') {
      nextParams.delete('tab');
    } else {
      nextParams.set('tab', tab);
    }
    setSearchParams(nextParams, { replace: true });
    setNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function resetListingFilters() {
    setSearch('');
    setTypeFilter('all');
    setStatusFilter('all');
  }

  function handleDecision(claim, decision) {
    const result = reviewClaim(claim.id, decision, notes[claim.id] || '');
    if (!result.ok) {
      addToast(result.error, 'error');
      return;
    }
    setNotes((previous) => ({ ...previous, [claim.id]: '' }));
    addToast(
      decision === 'approved'
        ? `Claim approved. The item is now marked as returned and the claimant has been notified.`
        : `Claim rejected. ${claim.claimantName} has been notified with your note.`,
      'success',
    );
  }

  function handleToggleStatus(item) {
    const nextStatus = item.status === 'active' ? 'resolved' : 'active';
    const result = updateItem(item.id, { status: nextStatus });
    if (!result.ok) {
      addToast(result.error, 'error');
      return;
    }
    addToast(
      nextStatus === 'resolved'
        ? `"${item.name}" is now marked as returned.`
        : `"${item.name}" has been reopened and is visible to students again.`,
      'success',
    );
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    const result = deleteItem(deleteTarget.id);
    if (!result.ok) {
      addToast(result.error, 'error');
      setDeleteTarget(null);
      return;
    }
    if (previewItemId === deleteTarget.id) setPreviewItemId(null);
    addToast(`"${deleteTarget.name}" was deleted. The reporter has been notified.`, 'success');
    setDeleteTarget(null);
  }

  function handleResetDemo() {
    const result = resetDemoData();
    if (!result.ok) {
      addToast(result.error, 'error');
      setResetOpen(false);
      return;
    }
    setNotes({});
    setClaimFilter('pending');
    setResetOpen(false);
    addToast('Demo data restored. All sample items, claims and notifications are back.', 'success');
  }

  function handleLogout() {
    logout();
    addToast('Admin session ended. You have been logged out.', 'info');
    navigate('/', { replace: true });
  }

  const tabTitle = TABS.find((tab) => tab.key === activeTab)?.label || 'Overview';

  return (
    <div className="admin-shell">
      <a href="#admin-content" className="skip-link">
        Skip to main content
      </a>

      <aside className={`admin-sidebar${navOpen ? ' is-open' : ''}`} aria-label="Admin navigation">
        <div className="admin-side-head">
          <Logo variant="light" to="/admin" />
          <span className="admin-tag">
            <ShieldCheck size={12} aria-hidden="true" />
            Admin
          </span>
        </div>

        <nav className="admin-nav">
          <span className="side-group-label">Console</span>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const badge =
              tab.key === 'claims' && pendingClaimsCount > 0
                ? pendingClaimsCount
                : tab.key === 'listings'
                  ? items.length
                  : null;
            return (
              <button
                key={tab.key}
                type="button"
                className={`admin-nav-link${activeTab === tab.key ? ' is-active' : ''}`}
                onClick={() => selectTab(tab.key)}
                aria-current={activeTab === tab.key ? 'page' : undefined}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{tab.label}</span>
                {badge !== null && <span className="side-badge">{badge > 99 ? '99+' : badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="admin-side-foot">
          <div className="admin-account">
            <span className="avatar avatar-light" aria-hidden="true">
              {getInitials(adminName)}
            </span>
            <div>
              <strong>{adminName}</strong>
              <small>Campus administrator</small>
            </div>
          </div>
          <Link to="/" className="admin-side-link">
            <Home size={17} aria-hidden="true" />
            Public home
          </Link>
          <button type="button" className="admin-side-link" onClick={() => setResetOpen(true)}>
            <RotateCcw size={17} aria-hidden="true" />
            Reset demo data
          </button>
          <button type="button" className="admin-side-link admin-logout" onClick={handleLogout}>
            <LogOut size={17} aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>

      {navOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close admin navigation"
          onClick={() => setNavOpen(false)}
        />
      )}

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="icon-btn admin-menu-btn"
              onClick={() => setNavOpen(true)}
              aria-label="Open admin navigation"
            >
              <Menu size={21} />
            </button>
            <div className="topbar-heading">
              <span>Admin Console</span>
              <strong>{tabTitle}</strong>
            </div>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-date">
              <CalendarDays size={16} aria-hidden="true" />
              {formatLongDate()}
            </span>
            <Link to="/" className="btn btn-outline btn-sm admin-public-link">
              <ExternalLink size={15} />
              View public site
            </Link>
            <button
              type="button"
              className="icon-btn admin-pending-btn"
              onClick={() => selectTab('claims')}
              aria-label={`Review pending claims (${pendingClaimsCount})`}
              title="Pending claim requests"
            >
              <ClipboardCheck size={19} />
              {pendingClaimsCount > 0 && (
                <span className="notif-dot">{pendingClaimsCount > 9 ? '9+' : pendingClaimsCount}</span>
              )}
            </button>
            <span className="avatar admin-top-avatar" aria-hidden="true">
              {getInitials(adminName)}
            </span>
          </div>
        </header>

        <main id="admin-content" className="admin-content" tabIndex={-1}>
          {activeTab === 'overview' && (
            <div className="page-stack">
              <section className="admin-hero">
                <span className="dash-hero-orb dash-hero-orb-one" aria-hidden="true" />
                <div className="admin-hero-copy">
                  <span className="dash-date">
                    <Sparkles size={14} aria-hidden="true" />
                    Admin overview
                  </span>
                  <h1>
                    {getGreeting()}, {firstName}
                  </h1>
                  <p>
                    {pendingClaimsCount > 0
                      ? `${pendingClaimsCount} claim request${pendingClaimsCount === 1 ? '' : 's'} ${pendingClaimsCount === 1 ? 'is' : 'are'} waiting for a decision, and ${activeCount} listings are currently active.`
                      : `All claim requests are reviewed. There are ${activeCount} active listings on campus right now.`}
                  </p>
                  <div className="admin-hero-actions">
                    <button type="button" className="btn btn-accent" onClick={() => selectTab('claims')}>
                      <ClipboardCheck size={17} />
                      Review claim requests
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost-light"
                      onClick={() => selectTab('listings')}
                    >
                      <PackageSearch size={17} />
                      Manage listings
                    </button>
                  </div>
                </div>

                <div className="admin-rate-card">
                  <span>Return rate</span>
                  <strong>{returnRate}%</strong>
                  <div className="admin-rate-bar" aria-hidden="true">
                    <span style={{ width: `${returnRate}%` }} />
                  </div>
                  <small>
                    {returnedCount} of {items.length} reported items returned
                  </small>
                </div>
              </section>

              <section className="stats-grid admin-stats-grid" aria-label="Admin summary">
                <div className="stat-card">
                  <span className="stat-icon stat-icon-navy" aria-hidden="true">
                    <PackageSearch size={21} />
                  </span>
                  <span className="stat-label">Total listings</span>
                  <strong className="stat-value">{items.length}</strong>
                  <span className="stat-hint">
                    {lostCount} lost · {foundCount} found
                  </span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon stat-icon-orange" aria-hidden="true">
                    <ClipboardCheck size={21} />
                  </span>
                  <span className="stat-label">Pending claims</span>
                  <strong className="stat-value">{pendingClaimsCount}</strong>
                  <span className="stat-hint">
                    {pendingClaimsCount > 0 ? 'Waiting for a decision' : 'Everything reviewed'}
                  </span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon stat-icon-sky" aria-hidden="true">
                    <Clock3 size={21} />
                  </span>
                  <span className="stat-label">Active listings</span>
                  <strong className="stat-value">{activeCount}</strong>
                  <span className="stat-hint">Visible on the student portal</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon stat-icon-green" aria-hidden="true">
                    <PackageCheck size={21} />
                  </span>
                  <span className="stat-label">Items returned</span>
                  <strong className="stat-value">{returnedCount}</strong>
                  <span className="stat-hint">Reunited with their owners</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon stat-icon-navy" aria-hidden="true">
                    <Users size={21} />
                  </span>
                  <span className="stat-label">Registered students</span>
                  <strong className="stat-value">{studentCount}</strong>
                  <span className="stat-hint">Including the demo student</span>
                </div>
              </section>

              <section className="admin-overview-grid">
                <div className="panel">
                  <div className="panel-head">
                    <div>
                      <h2>Pending claim queue</h2>
                      <p>Oldest requests are shown so nobody waits too long.</p>
                    </div>
                    <span className="count-chip">{pendingClaims.length}</span>
                  </div>

                  {pendingClaims.length > 0 ? (
                    <div className="admin-queue">
                      {[...pendingClaims]
                        .sort((a, b) => new Date(a.claim.createdAt) - new Date(b.claim.createdAt))
                        .slice(0, 3)
                        .map(({ claim, item }) => (
                          <div key={claim.id} className="admin-queue-row">
                            <img src={getItemImage(item)} alt="" className="report-thumb" />
                            <div className="admin-queue-copy">
                              <strong>
                                {claim.claimantName} → {item.name}
                              </strong>
                              <small>
                                {claim.reference} · {claim.kind === 'ownership' ? 'Ownership claim' : 'Found-item response'} ·{' '}
                                {formatRelative(claim.createdAt)}
                              </small>
                              <p>{claim.message}</p>
                            </div>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => selectTab('claims')}
                            >
                              Review
                            </button>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="mini-empty">
                      <span className="mini-empty-icon mini-empty-icon-success" aria-hidden="true">
                        <CheckCircle2 size={22} />
                      </span>
                      <strong>No pending claim requests</strong>
                      <p>Every claim has been reviewed. New requests will appear here automatically.</p>
                    </div>
                  )}

                  <button type="button" className="panel-link" onClick={() => selectTab('claims')}>
                    Open claim requests <ArrowRight size={15} />
                  </button>
                </div>

                <div className="panel">
                  <div className="panel-head">
                    <div>
                      <h2>Recent listings</h2>
                      <p>The newest reports across lost and found.</p>
                    </div>
                    <span className="count-chip">{items.length}</span>
                  </div>

                  <div className="admin-queue">
                    {recentListings.map((item) => (
                      <div key={item.id} className="admin-queue-row admin-queue-row-compact">
                        <img src={getItemImage(item)} alt="" className="report-thumb" />
                        <div className="admin-queue-copy">
                          <strong>{item.name}</strong>
                          <small>
                            {item.type === 'lost' ? 'Lost' : 'Found'} · {item.reporterName} ·{' '}
                            {formatRelative(item.createdAt)}
                          </small>
                        </div>
                        <StatusBadge status={getAvailability(item, claims)} />
                        <button
                          type="button"
                          className="icon-btn table-btn"
                          onClick={() => setPreviewItemId(item.id)}
                          aria-label={`Preview ${item.name}`}
                          title="Preview listing"
                        >
                          <Eye size={17} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button type="button" className="panel-link" onClick={() => selectTab('listings')}>
                    Manage all listings <ArrowRight size={15} />
                  </button>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'claims' && (
            <div className="page-stack">
              <PageHeader
                eyebrow="Admin console"
                title="Claim Requests"
                description="Review ownership claims and found-item responses. Approving a claim marks the item as returned; rejecting a claim lets the student try again with better details."
              />

              <div className="pill-tabs admin-claim-tabs" role="tablist" aria-label="Filter claim requests">
                {CLAIM_FILTERS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="tab"
                    aria-selected={claimFilter === option.value}
                    className={claimFilter === option.value ? 'is-active' : ''}
                    onClick={() => setClaimFilter(option.value)}
                  >
                    {option.label}
                    <span>{claimCounts[option.value]}</span>
                  </button>
                ))}
              </div>

              {claimsDetailed.length === 0 ? (
                <EmptyState
                  icon={Inbox}
                  title="No claim requests yet"
                  description="When a student claims a found item or reports finding a lost one, the request will appear here for review."
                />
              ) : visibleClaims.length === 0 ? (
                <EmptyState
                  icon={claimFilter === 'pending' ? CheckCircle2 : Inbox}
                  title={
                    claimFilter === 'pending'
                      ? 'No pending claims — nice work!'
                      : `No ${claimFilter} claim requests`
                  }
                  description={
                    claimFilter === 'pending'
                      ? 'Every claim request has been reviewed. New submissions will appear here automatically.'
                      : 'Nothing matches this status right now. Choose another filter to see different requests.'
                  }
                  action={
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setClaimFilter('all')}
                    >
                      View all requests
                    </button>
                  }
                />
              ) : (
                <div className="admin-claim-list">
                  {visibleClaims.map(({ claim, item }) => {
                    const isPending = claim.status === 'pending';
                    return (
                      <article key={claim.id} className={`admin-claim-card admin-claim-${claim.status}`}>
                        <div className="admin-claim-top">
                          <div className="admin-claim-item">
                            <img src={getItemImage(item)} alt="" />
                            <div>
                              <span className="claim-ref">Ref: {claim.reference}</span>
                              <h2>{item.name}</h2>
                              <p>
                                {claim.kind === 'ownership' ? 'Ownership claim' : 'Found-item response'} ·{' '}
                                {item.type === 'lost' ? 'Lost item' : 'Found item'} · {item.location}
                              </p>
                            </div>
                          </div>
                          <StatusBadge status={claim.status} />
                        </div>

                        <div className="admin-claim-facts">
                          <div>
                            <span className="claim-label">
                              <UserRound size={15} aria-hidden="true" />
                              Claimant
                            </span>
                            <strong>{claim.claimantName}</strong>
                            <p>{claim.claimantEmail}</p>
                            <small>Submitted {formatRelative(claim.createdAt)}</small>
                          </div>
                          <div>
                            <span className="claim-label">
                              <PackageSearch size={15} aria-hidden="true" />
                              Item snapshot
                            </span>
                            <strong>
                              {item.category} · {formatItemDate(item.date)}
                            </strong>
                            <p>
                              {item.location} · Reported by {item.reporterName}
                            </p>
                            <small>
                              Listing status: {item.status === 'resolved' ? 'Returned' : 'Active'}
                            </small>
                          </div>
                        </div>

                        <div className="claim-message">
                          <span className="claim-label">
                            <MessageSquare size={15} aria-hidden="true" />
                            Claimant’s message
                          </span>
                          <p>{claim.message}</p>
                        </div>

                        {isPending ? (
                          <div className="admin-decision-box">
                            <label className="form-label" htmlFor={`note-${claim.id}`}>
                              Review note
                              <span className="optional-tag">Optional</span>
                            </label>
                            <textarea
                              id={`note-${claim.id}`}
                              className="form-textarea"
                              rows={2}
                              maxLength={300}
                              placeholder="Add a note for the claimant. It appears in their notification and on My Claims."
                              value={notes[claim.id] || ''}
                              onChange={(event) =>
                                setNotes((previous) => ({ ...previous, [claim.id]: event.target.value }))
                              }
                            />
                            <div className="admin-decision-actions">
                              <p>
                                <ShieldCheck size={15} aria-hidden="true" />
                                Approving marks “{item.name}” as returned and closes other pending claims for it.
                              </p>
                              <div className="admin-decision-buttons">
                                <button
                                  type="button"
                                  className="btn btn-danger-soft"
                                  onClick={() => handleDecision(claim, 'rejected')}
                                >
                                  <XCircle size={17} />
                                  Reject claim
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-success"
                                  onClick={() => handleDecision(claim, 'approved')}
                                >
                                  <CheckCircle2 size={17} />
                                  Approve claim
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className={`claim-decision claim-decision-${claim.status}`}>
                            {claim.status === 'approved' ? (
                              <CheckCircle2 size={18} aria-hidden="true" />
                            ) : (
                              <XCircle size={18} aria-hidden="true" />
                            )}
                            <div>
                              <strong>
                                {claim.status === 'approved' ? 'Approved' : 'Rejected'} on{' '}
                                {formatRelative(claim.reviewedAt)}
                              </strong>
                              <p>Admin note: {claim.adminNote}</p>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'listings' && (
            <div className="page-stack">
              <PageHeader
                eyebrow="Admin console"
                title="Manage Listings"
                description="Review every reported item. Preview details, mark items as returned or reopen them, and remove listings that break campus rules."
              />

              <section className="filter-panel admin-filter-panel" aria-label="Filter listings">
                <div className="filter-field filter-search">
                  <label htmlFor="admin-listing-search">Search listings</label>
                  <div className="input-wrap has-trailing">
                    <Search size={18} aria-hidden="true" />
                    <input
                      id="admin-listing-search"
                      className="form-input"
                      type="search"
                      placeholder="Search by item, category, reporter or location…"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                    {search && (
                      <button
                        type="button"
                        className="input-trailing-btn"
                        onClick={() => setSearch('')}
                        aria-label="Clear listing search"
                      >
                        <X size={17} />
                      </button>
                    )}
                  </div>
                </div>
                <div className="filter-field">
                  <label htmlFor="admin-type-filter">Item type</label>
                  <select
                    id="admin-type-filter"
                    className="form-select"
                    value={typeFilter}
                    onChange={(event) => setTypeFilter(event.target.value)}
                  >
                    <option value="all">All types</option>
                    <option value="lost">Lost items</option>
                    <option value="found">Found items</option>
                  </select>
                </div>
                <div className="filter-field">
                  <label htmlFor="admin-status-filter">Listing status</label>
                  <select
                    id="admin-status-filter"
                    className="form-select"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                  >
                    <option value="all">All statuses</option>
                    <option value="active">Active</option>
                    <option value="resolved">Returned</option>
                  </select>
                </div>
                {hasListingFilters && (
                  <button type="button" className="btn btn-ghost filter-reset" onClick={resetListingFilters}>
                    <RotateCcw size={16} />
                    Reset filters
                  </button>
                )}
              </section>

              <div className="results-bar" aria-live="polite">
                <p>
                  Showing <strong>{filteredListings.length}</strong> of {items.length} listing
                  {items.length === 1 ? '' : 's'}
                </p>
                {hasListingFilters && (
                  <button type="button" className="text-btn" onClick={resetListingFilters}>
                    Clear all filters
                  </button>
                )}
              </div>

              {filteredListings.length > 0 ? (
                <div className="panel admin-table-panel">
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th scope="col">Item</th>
                          <th scope="col">Type</th>
                          <th scope="col">Reported by</th>
                          <th scope="col">Location &amp; date</th>
                          <th scope="col">Status</th>
                          <th scope="col" className="cell-actions">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredListings.map((item) => {
                          const isActive = item.status === 'active';
                          return (
                            <tr key={item.id}>
                              <td data-label="Item">
                                <div className="table-item">
                                  <img src={getItemImage(item)} alt="" />
                                  <div>
                                    <strong>{item.name}</strong>
                                    <small>{item.category}</small>
                                  </div>
                                </div>
                              </td>
                              <td data-label="Type">
                                <span className={`mini-type mini-type-${item.type}`}>
                                  {item.type === 'lost' ? 'Lost' : 'Found'}
                                </span>
                              </td>
                              <td data-label="Reported by">
                                <div className="table-stack">
                                  <strong>{item.reporterName}</strong>
                                  <small>{item.reporterEmail}</small>
                                </div>
                              </td>
                              <td data-label="Location & date">
                                <div className="table-stack">
                                  <strong>
                                    <MapPin size={14} aria-hidden="true" />
                                    {item.location}
                                  </strong>
                                  <small>
                                    {item.type === 'lost' ? 'Lost ' : 'Found '}
                                    {formatItemDate(item.date)}
                                  </small>
                                </div>
                              </td>
                              <td data-label="Status">
                                <StatusBadge status={getAvailability(item, claims)} />
                              </td>
                              <td data-label="Actions" className="cell-actions">
                                <div className="table-actions">
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    onClick={() => setPreviewItemId(item.id)}
                                  >
                                    <Eye size={15} />
                                    Preview
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-btn table-btn"
                                    onClick={() => handleToggleStatus(item)}
                                    aria-label={
                                      isActive
                                        ? `Mark ${item.name} as returned`
                                        : `Reopen ${item.name}`
                                    }
                                    title={isActive ? 'Mark as returned' : 'Reopen listing'}
                                  >
                                    {isActive ? <PackageCheck size={18} /> : <RotateCcw size={18} />}
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-btn table-btn table-btn-danger"
                                    onClick={() => setDeleteTarget(item)}
                                    aria-label={`Delete ${item.name}`}
                                    title="Delete listing"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={PackageSearch}
                  title={items.length === 0 ? 'No listings on campus yet' : 'No listings match your filters'}
                  description={
                    items.length === 0
                      ? 'When students report lost or found items, they will appear here for you to manage.'
                      : 'Try a different search term, switch the type or status filter, or reset everything to see all listings.'
                  }
                  action={
                    hasListingFilters ? (
                      <button type="button" className="btn btn-outline" onClick={resetListingFilters}>
                        <RotateCcw size={16} />
                        Reset filters
                      </button>
                    ) : undefined
                  }
                />
              )}
            </div>
          )}
        </main>
      </div>

      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItemId(null)}
        title={previewItem?.name || 'Listing preview'}
        subtitle={
          previewItem
            ? `${previewItem.type === 'lost' ? 'Lost item' : 'Found item'} · Reported by ${previewItem.reporterName}`
            : ''
        }
        size="lg"
        footer={
          previewItem ? (
            <>
              <button type="button" className="btn btn-outline" onClick={() => setPreviewItemId(null)}>
                Close
              </button>
              <button
                type="button"
                className={`btn ${previewItem.status === 'active' ? 'btn-success' : 'btn-primary'}`}
                onClick={() => handleToggleStatus(previewItem)}
              >
                {previewItem.status === 'active' ? (
                  <>
                    <PackageCheck size={17} />
                    Mark as returned
                  </>
                ) : (
                  <>
                    <RotateCcw size={17} />
                    Reopen listing
                  </>
                )}
              </button>
            </>
          ) : null
        }
      >
        {previewItem && (
          <div className="preview-modal-grid">
            <div className="preview-modal-img">
              <img src={getItemImage(previewItem)} alt={previewItem.name} />
              <div className="preview-modal-badges">
                <span className={`type-pill type-pill-${previewItem.type} type-pill-static`}>
                  {previewItem.type === 'lost' ? 'Lost' : 'Found'}
                </span>
                <StatusBadge status={getAvailability(previewItem, claims)} />
              </div>
            </div>

            <div className="preview-modal-info">
              <span className="item-category">{previewItem.category}</span>
              <h3>{previewItem.name}</h3>
              <p className="preview-modal-desc">{previewItem.description}</p>

              <dl className="preview-facts">
                <div>
                  <dt>Location</dt>
                  <dd>{previewItem.location}</dd>
                </div>
                <div>
                  <dt>{previewItem.type === 'lost' ? 'Date lost' : 'Date found'}</dt>
                  <dd>{formatItemDate(previewItem.date)}</dd>
                </div>
                <div>
                  <dt>Reported by</dt>
                  <dd>{previewItem.reporterName}</dd>
                </div>
                <div>
                  <dt>Reporter email</dt>
                  <dd>{previewItem.reporterEmail}</dd>
                </div>
                <div>
                  <dt>Listing created</dt>
                  <dd>{formatRelative(previewItem.createdAt)}</dd>
                </div>
                <div>
                  <dt>Claims on this item</dt>
                  <dd>
                    {previewClaims.length} total ·{' '}
                    {previewClaims.filter((claim) => claim.status === 'pending').length} pending
                  </dd>
                </div>
              </dl>

              <p className="preview-modal-note">
                <ShieldCheck size={15} aria-hidden="true" />
                Listing ID: {previewItem.id}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete this listing?"
        message={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently removed. Any claims linked to it will also be deleted, and the reporter will be notified.`
            : ''
        }
        confirmLabel="Delete listing"
        cancelLabel="Keep listing"
      />

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemo}
        title="Reset demo data?"
        message="All items, claims and notifications will be restored to the original sample data. Student and admin accounts (including newly registered ones) stay exactly as they are."
        confirmLabel="Reset demo data"
        cancelLabel="Keep current data"
      />
    </div>
  );
}
