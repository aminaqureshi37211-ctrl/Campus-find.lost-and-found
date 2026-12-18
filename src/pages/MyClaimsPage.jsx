import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  MessageSquare,
  PackageCheck,
  PackageSearch,
  SearchX,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { formatDateTime, formatItemDate, formatRelative } from '../utils/helpers';
import { getItemImage } from '../utils/itemImages';

const FILTERS = [
  { value: 'all', label: 'All claims' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

export default function MyClaimsPage() {
  const { currentUser } = useAuth();
  const { claims, items } = useData();
  const [filter, setFilter] = useState('all');

  const myClaims = useMemo(
    () =>
      claims
        .filter((claim) => claim.claimantId === currentUser?.id)
        .map((claim) => ({ claim, item: items.find((item) => item.id === claim.itemId) }))
        .filter((entry) => Boolean(entry.item))
        .sort((a, b) => new Date(b.claim.createdAt).getTime() - new Date(a.claim.createdAt).getTime()),
    [claims, items, currentUser],
  );

  const counts = {
    all: myClaims.length,
    pending: myClaims.filter(({ claim }) => claim.status === 'pending').length,
    approved: myClaims.filter(({ claim }) => claim.status === 'approved').length,
    rejected: myClaims.filter(({ claim }) => claim.status === 'rejected').length,
  };

  const visibleClaims = myClaims.filter(
    ({ claim }) => filter === 'all' || claim.status === filter,
  );

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Claim centre"
        title="My Claims"
        description="Follow every claim and found-item response you have submitted. Each one is reviewed by a campus admin."
        actions={
          <>
            <Link to="/found" className="btn btn-outline">
              <PackageCheck size={17} />
              Browse found items
            </Link>
            <Link to="/lost" className="btn btn-primary">
              <PackageSearch size={17} />
              Browse lost items
            </Link>
          </>
        }
      />

      <div className="claim-summary-row">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`claim-filter-card${filter === option.value ? ' is-active' : ''}`}
            onClick={() => setFilter(option.value)}
            aria-pressed={filter === option.value}
          >
            <span>{option.label}</span>
            <strong>{counts[option.value]}</strong>
          </button>
        ))}
      </div>

      {myClaims.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No claims yet"
          description="When you claim a found item or let an owner know you found their lost item, it will appear here so you can track its progress."
          action={
            <>
              <Link to="/found" className="btn btn-primary">
                Browse found items
              </Link>
              <Link to="/lost" className="btn btn-outline">
                Browse lost items
              </Link>
            </>
          }
        />
      ) : visibleClaims.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={`No ${filter} claims`}
          description="None of your claims match this status right now. Choose another filter to see your other claims."
          action={
            <button type="button" className="btn btn-outline" onClick={() => setFilter('all')}>
              Show all claims
            </button>
          }
        />
      ) : (
        <div className="claims-list">
          {visibleClaims.map(({ claim, item }) => {
            const isLost = item.type === 'lost';
            const decisionIcon =
              claim.status === 'approved' ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : claim.status === 'rejected' ? (
                <XCircle size={18} aria-hidden="true" />
              ) : (
                <Clock3 size={18} aria-hidden="true" />
              );

            return (
              <article key={claim.id} className={`claim-card claim-card-${claim.status}`}>
                <div className="claim-card-main">
                  <Link to={`/items/${item.id}`} className="claim-thumb" aria-label={`View ${item.name}`}>
                    <img src={getItemImage(item)} alt="" />
                  </Link>

                  <div className="claim-content">
                    <div className="claim-topline">
                      <span className="claim-ref">Ref: {claim.reference}</span>
                      <StatusBadge status={claim.status} />
                    </div>

                    <div className="claim-title-row">
                      <div>
                        <h2>
                          <Link to={`/items/${item.id}`}>{item.name}</Link>
                        </h2>
                        <p className="claim-item-meta">
                          {claim.kind === 'ownership' ? 'Ownership claim' : 'Found-item response'} ·{' '}
                          {isLost ? 'Lost' : 'Found'} item · {item.location} ·{' '}
                          {formatItemDate(item.date)}
                        </p>
                      </div>
                      <span className={`type-pill type-pill-${isLost ? 'lost' : 'found'} type-pill-static`}>
                        {isLost ? 'Lost' : 'Found'}
                      </span>
                    </div>

                    <div className="claim-message">
                      <span className="claim-label">
                        <MessageSquare size={15} aria-hidden="true" />
                        Your message
                      </span>
                      <p>{claim.message}</p>
                    </div>

                    <div className={`claim-decision claim-decision-${claim.status}`}>
                      {decisionIcon}
                      <div>
                        <strong>
                          {claim.status === 'pending'
                            ? 'Waiting for admin review'
                            : claim.status === 'approved'
                              ? 'Claim approved'
                              : 'Claim not approved'}
                        </strong>
                        {claim.status === 'pending' ? (
                          <p>
                            Submitted {formatRelative(claim.createdAt)}. We will notify you as soon as
                            a campus admin makes a decision.
                          </p>
                        ) : (
                          <p>
                            Reviewed {formatDateTime(claim.reviewedAt)}. Admin note: {claim.adminNote}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="claim-footer">
                      <span className="claim-dates">
                        Submitted {formatDateTime(claim.createdAt)}
                        {claim.reviewedAt && ` · Reviewed ${formatRelative(claim.reviewedAt)}`}
                      </span>
                      <Link to={`/items/${item.id}`} className="btn btn-outline btn-sm">
                        View item
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {myClaims.length > 0 && (
        <div className="claims-help">
          <span className="claims-help-icon" aria-hidden="true">
            <ShieldCheck size={19} />
          </span>
          <p>
            <strong>How decisions work:</strong> a campus admin checks each claim against the item
            details. Approved claims include collection notes; if a claim is rejected, you can
            submit a new one with more specific details while the item is still active.
          </p>
        </div>
      )}
    </div>
  );
}
