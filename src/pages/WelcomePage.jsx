import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  HeartHandshake,
  MapPin,
  PackageCheck,
  PackageSearch,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import Footer from '../components/layout/Footer';
import ItemCard from '../components/ui/ItemCard';
import EmptyState from '../components/ui/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { getItemImage, ITEM_IMAGES } from '../utils/itemImages';

const STEPS = [
  {
    number: '01',
    icon: PlusCircle,
    title: 'Report it in a minute',
    text: 'Tell us what you lost or found, where and when. Add a photo so classmates can recognise it quickly.',
  },
  {
    number: '02',
    icon: ClipboardCheck,
    title: 'Browse, search or get notified',
    text: 'Filter by category and campus location. New listings that match campus life appear in your notifications.',
  },
  {
    number: '03',
    icon: HeartHandshake,
    title: 'Claim, verify and reunite',
    text: 'Submit a claim with identifying details. A campus admin reviews it before you collect the item.',
  },
];

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: 'Admin-reviewed claims',
    text: 'No item is handed over until a campus admin approves the claim.',
  },
  {
    icon: Bell,
    title: 'Updates that matter',
    text: 'Track claim decisions and new listings from one notification centre.',
  },
  {
    icon: GraduationCap,
    title: 'Made for campus life',
    text: 'Locations, categories and wording designed around university routines.',
  },
];

export default function WelcomePage() {
  const { currentUser, users } = useAuth();
  const { items, claims } = useData();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchType, setSearchType] = useState('found');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewType, setPreviewType] = useState('found');

  useEffect(() => {
    if (!location.hash) return undefined;
    const id = location.hash.replace('#', '');
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.hash, location.key]);

  const activeItems = useMemo(() => items.filter((item) => item.status === 'active'), [items]);
  const lostActiveCount = activeItems.filter((item) => item.type === 'lost').length;
  const foundActiveCount = activeItems.filter((item) => item.type === 'found').length;
  const reunitedCount = items.filter((item) => item.status === 'resolved').length;
  const studentCount = users.filter((user) => user.role === 'student').length;

  const previewItems = useMemo(
    () =>
      activeItems
        .filter((item) => item.type === previewType)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3),
    [activeItems, previewType],
  );

  const dashboardPath = currentUser?.role === 'admin' ? '/admin' : '/dashboard';

  function handleSearch(event) {
    event.preventDefault();
    const query = searchQuery.trim();
    const target = query ? `/${searchType}?search=${encodeURIComponent(query)}` : `/${searchType}`;
    navigate(target);
  }

  return (
    <div className="landing">
      <PublicNavbar />

      <main id="main-content">
        <section className="hero-wrap">
          <div className="container">
            <div className="hero">
              <span className="hero-orb hero-orb-one" aria-hidden="true" />
              <span className="hero-orb hero-orb-two" aria-hidden="true" />
              <div className="hero-copy">
                <span className="hero-eyebrow">
                  <Sparkles size={15} aria-hidden="true" />
                  Your campus. One trusted place.
                </span>
                <h1>
                  Lost something? <span>Let&apos;s get it back</span> to you.
                </h1>
                <p className="hero-text">
                  CampusFind connects students who lose belongings with the people who find them.
                  Report an item, search by location and claim it safely — all in one simple portal.
                </p>

                <form className="hero-search" onSubmit={handleSearch} role="search">
                  <div className="hero-search-types" role="group" aria-label="Choose which list to search">
                    <button
                      type="button"
                      className={searchType === 'found' ? 'is-active' : ''}
                      aria-pressed={searchType === 'found'}
                      onClick={() => setSearchType('found')}
                    >
                      Found
                    </button>
                    <button
                      type="button"
                      className={searchType === 'lost' ? 'is-active' : ''}
                      aria-pressed={searchType === 'lost'}
                      onClick={() => setSearchType('lost')}
                    >
                      Lost
                    </button>
                  </div>
                  <div className="hero-search-input">
                    <Search size={19} aria-hidden="true" />
                    <label htmlFor="hero-search" className="sr-only">
                      Search items
                    </label>
                    <input
                      id="hero-search"
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder={
                        searchType === 'found'
                          ? 'Try “ID card”, “bottle” or “library”'
                          : 'Try “wallet”, “phone” or “backpack”'
                      }
                    />
                  </div>
                  <button type="submit" className="btn btn-primary hero-search-btn">
                    Search
                    <ArrowRight size={17} />
                  </button>
                </form>

                <div className="hero-actions">
                  <Link
                    to={currentUser ? dashboardPath : '/register'}
                    className="btn btn-accent btn-lg"
                  >
                    {currentUser ? 'Open my dashboard' : 'Create an account'}
                    <ArrowRight size={18} />
                  </Link>
                  <Link to="/found" className="btn btn-ghost-light btn-lg">
                    Browse found items
                  </Link>
                </div>

                {!currentUser && (
                  <p className="hero-login-hint">
                    Already have an account? <Link to="/login">Log in here</Link>
                  </p>
                )}

                <div className="hero-stats" aria-label="CampusFind at a glance">
                  <div>
                    <strong>{activeItems.length}</strong>
                    <span>Active listings</span>
                  </div>
                  <div>
                    <strong>{reunitedCount}</strong>
                    <span>Items reunited</span>
                  </div>
                  <div>
                    <strong>{studentCount}</strong>
                    <span>Campus students</span>
                  </div>
                </div>
              </div>

              <div className="hero-visual" aria-hidden="true">
                <div className="hero-mini-img hero-mini-wallet">
                  <img src={ITEM_IMAGES.wallet} alt="" />
                </div>
                <div className="hero-mini-img hero-mini-book">
                  <img src={ITEM_IMAGES.book} alt="" />
                </div>

                <div className="hero-preview-card">
                  <div className="hero-preview-img">
                    <img src={getItemImage({ imageKey: 'id-card' })} alt="" />
                    <span className="type-pill type-pill-found">Found</span>
                  </div>
                  <div className="hero-preview-body">
                    <small>ID Cards &amp; Documents</small>
                    <strong>Student ID Card</strong>
                    <span className="hero-preview-meta">
                      <MapPin size={14} /> Academic Block A
                    </span>
                    <span className="hero-preview-status">
                      <CheckCircle2 size={15} /> Verified &amp; waiting for its owner
                    </span>
                  </div>
                </div>

                <div className="hero-float hero-float-top">
                  <span className="hero-float-icon">
                    <Bell size={17} />
                  </span>
                  <div>
                    <strong>New match!</strong>
                    <small>Library Book near you</small>
                  </div>
                </div>

                <div className="hero-float hero-float-bottom">
                  <span className="hero-float-check">
                    <Check size={17} />
                  </span>
                  <div>
                    <strong>Reunited</strong>
                    <small>Scientific Calculator</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="welcome-previews">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Browse the board</span>
                <h2>Recently reported on campus</h2>
                <p>Fresh lost and found reports from around the university.</p>
              </div>
              <div className="preview-tabs" role="tablist" aria-label="Item preview type">
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewType === 'found'}
                  className={previewType === 'found' ? 'is-active' : ''}
                  onClick={() => setPreviewType('found')}
                >
                  <PackageCheck size={16} />
                  Found
                  <span>{foundActiveCount}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewType === 'lost'}
                  className={previewType === 'lost' ? 'is-active' : ''}
                  onClick={() => setPreviewType('lost')}
                >
                  <PackageSearch size={16} />
                  Lost
                  <span>{lostActiveCount}</span>
                </button>
              </div>
            </div>

            {previewItems.length > 0 ? (
              <div className="items-grid">
                {previewItems.map((item) => (
                  <ItemCard key={item.id} item={item} claims={claims} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={previewType === 'found' ? PackageCheck : PackageSearch}
                title={`No ${previewType} items yet`}
                description="New reports will appear here as soon as the campus community posts them."
              />
            )}

            <div className="preview-actions">
              <Link to={`/${previewType}`} className="btn btn-outline">
                View all {previewType} items
                <ArrowRight size={17} />
              </Link>
              <Link to={`/report/${previewType === 'found' ? 'lost' : 'found'}`} className="btn btn-ghost">
                {previewType === 'found' ? 'Lost something? Report it' : 'Found something? Report it'}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="container">
            <div className="section-head section-head-center">
              <div>
                <span className="eyebrow">How it works</span>
                <h2>Three simple steps to a happy reunion</h2>
                <p>Clear status updates and a guided claim process keep everything easy to follow.</p>
              </div>
            </div>

            <div className="steps-grid">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <article className="step-card" key={step.number}>
                    <div className="step-top">
                      <span className="step-icon" aria-hidden="true">
                        <Icon size={24} />
                      </span>
                      <span className="step-number" aria-hidden="true">
                        {step.number}
                      </span>
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </article>
                );
              })}
            </div>

            <div className="trust-strip">
              {TRUST_POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <div className="trust-item" key={point.title}>
                    <span className="trust-icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <div>
                      <strong>{point.title}</strong>
                      <p>{point.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div className="container">
            <div className="cta-card">
              <span className="cta-orb" aria-hidden="true" />
              <div>
                <span className="hero-eyebrow">
                  <Sparkles size={15} aria-hidden="true" />
                  Ready when you are
                </span>
                <h2>One campus. One place for everything lost and found.</h2>
                <p>
                  Join your classmates on CampusFind and help keep belongings moving back to the
                  people who need them.
                </p>
              </div>
              <div className="cta-actions">
                {currentUser ? (
                  <Link to={dashboardPath} className="btn btn-accent btn-lg">
                    Open dashboard
                    <ArrowRight size={18} />
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-accent btn-lg">
                      Register now
                      <ArrowRight size={18} />
                    </Link>
                    <Link to="/login" className="btn btn-ghost-light btn-lg">
                      Log in
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
