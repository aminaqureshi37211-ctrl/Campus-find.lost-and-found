import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Info,
  MapPin,
  MessageSquare,
  PackageCheck,
  PackageSearch,
  Pencil,
  Send,
  ShieldCheck,
  Tag,
  UserRound,
} from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';
import Field from '../components/ui/Field';
import Modal from '../components/ui/Modal';
import StatusBadge, { getAvailability } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import {
  formatDateTime,
  formatItemDate,
  formatRelative,
  getInitials,
} from '../utils/helpers';
import { getItemImage } from '../utils/itemImages';
import { validateClaimMessage } from '../utils/validation';

export default function ItemDetailsPage() {
  const { itemId } = useParams();
  const { currentUser } = useAuth();
  const { items, claims, submitClaim } = useData();
  const { addToast } = useToast();

  const [claimOpen, setClaimOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [claimError, setClaimError] = useState('');

  useEffect(() => {
    setClaimOpen(false);
    setMessage('');
    setFieldError('');
    setClaimError('');
  }, [itemId]);

  const item = items.find((entry) => entry.id === itemId);

  const itemClaims = useMemo(
    () =>
      claims
        .filter((claim) => claim.itemId === itemId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [claims, itemId],
  );

  if (!item) {
    return (
      <div className="page-stack">
        <EmptyState
          icon={PackageSearch}
          title="Item not found"
          description="This listing may have been removed, or the link may be incorrect. Browse the latest lost and found items instead."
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
      </div>
    );
  }

  const isLost = item.type === 'lost';
  const isResolved = item.status === 'resolved';
  const isOwner = item.reporterId === currentUser?.id;
  const status = getAvailability(item, claims);
  const myClaim = itemClaims.find((claim) => claim.claimantId === currentUser?.id);
  const activeClaim = myClaim && (myClaim.status === 'pending' || myClaim.status === 'approved') ? myClaim : null;
  const backPath = isLost ? '/lost' : '/found';
  const claimNoun = isLost ? 'found-item response' : 'claim';

  function openClaimModal() {
    setMessage('');
    setFieldError('');
    setClaimError('');
    setClaimOpen(true);
  }

  function closeClaimModal() {
    setClaimOpen(false);
    setClaimError('');
    setFieldError('');
  }

  function handleClaimSubmit(event) {
    event.preventDefault();
    const validationError = validateClaimMessage(message);
    if (validationError) {
      setFieldError(validationError);
      document.getElementById('claim-message')?.focus();
      return;
    }

    const result = submitClaim(item.id, message);
    if (!result.ok) {
      setClaimError(result.error);
      return;
    }

    setClaimOpen(false);
    setMessage('');
    setFieldError('');
    setClaimError('');
    addToast(
      isLost
        ? 'Thank you! Your response was sent to a campus admin for review.'
        : 'Claim submitted! You can follow its progress on the My Claims page.',
      'success',
    );
  }

  const nextSteps = isLost
    ? [
        'Tell us where and when you found the item, and where it is being kept safely.',
        'A campus admin reviews your response and verifies the details with the owner.',
        'Once confirmed, hand the item to the Student Centre so the owner can collect it.',
      ]
    : [
        'Submit a claim describing a detail only the real owner would know.',
        'A campus admin compares your description with the item and the finder’s report.',
        'If approved, collect the item from the Student Centre with your student ID card.',
      ];

  return (
    <div className="page-stack">
      <div>
        <Link to={backPath} className="back-link">
          <ArrowLeft size={16} />
          Back to {isLost ? 'lost' : 'found'} items
        </Link>
      </div>

      <div className="details-grid">
        <article className="details-card">
          <div className="details-image-wrap">
            <img src={getItemImage(item)} alt={item.name} />
            <span className={`type-pill type-pill-${isLost ? 'lost' : 'found'}`}>
              {isLost ? 'Lost item' : 'Found item'}
            </span>
          </div>

          <div className="details-body">
            <div className="details-title-row">
              <div>
                <span className="item-category">{item.category}</span>
                <h1>{item.name}</h1>
              </div>
              <StatusBadge status={status} />
            </div>

            <p className="details-lede">
              {isResolved
                ? 'Good news — this item has already been returned to its owner.'
                : isLost
                  ? `Reported missing on ${formatItemDate(item.date)}. If you have seen it, let the owner know.`
                  : `Found on ${formatItemDate(item.date)} and waiting for its owner to come forward.`}
            </p>

            <dl className="details-facts">
              <div className="fact">
                <span className="fact-icon" aria-hidden="true">
                  <MapPin size={19} />
                </span>
                <div>
                  <dt>{isLost ? 'Last seen location' : 'Found location'}</dt>
                  <dd>{item.location}</dd>
                </div>
              </div>
              <div className="fact">
                <span className="fact-icon" aria-hidden="true">
                  <CalendarDays size={19} />
                </span>
                <div>
                  <dt>{isLost ? 'Date lost' : 'Date found'}</dt>
                  <dd>{formatItemDate(item.date)}</dd>
                </div>
              </div>
              <div className="fact">
                <span className="fact-icon" aria-hidden="true">
                  <Tag size={19} />
                </span>
                <div>
                  <dt>Category</dt>
                  <dd>{item.category}</dd>
                </div>
              </div>
              <div className="fact">
                <span className="fact-icon" aria-hidden="true">
                  <Clock3 size={19} />
                </span>
                <div>
                  <dt>Reported</dt>
                  <dd>{formatRelative(item.createdAt)}</dd>
                </div>
              </div>
            </dl>

            <section className="details-section" aria-labelledby="description-heading">
              <h2 id="description-heading">Description</h2>
              <p className="details-description">{item.description}</p>
            </section>

            <section className="details-section" aria-labelledby="next-steps-heading">
              <h2 id="next-steps-heading">What happens next?</h2>
              <ol className="next-steps">
                {nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          </div>
        </article>

        <aside className="details-side">
          <section className="panel claim-panel" aria-labelledby="claim-panel-heading">
            <span className="claim-panel-icon" aria-hidden="true">
              {isLost ? <PackageCheck size={22} /> : <ShieldCheck size={22} />}
            </span>
            <h2 id="claim-panel-heading">
              {isResolved ? 'This item is back home' : isLost ? 'Found this item?' : 'Is this yours?'}
            </h2>

            {isOwner && (
              <>
                <p>
                  You reported this item, so you cannot submit a {claimNoun} for it. Keep the
                  details up to date or reopen it if you still need help.
                </p>
                <Link to={`/edit-item/${item.id}`} className="btn btn-outline btn-block">
                  <Pencil size={16} />
                  Edit my report
                </Link>
                <Link to="/profile" className="btn btn-ghost btn-block">
                  Manage my reports
                  <ArrowRight size={16} />
                </Link>
              </>
            )}

            {!isOwner && activeClaim?.status === 'approved' && (
              <>
                <div className="notice-box notice-success">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>Your claim was approved. Follow the collection note in My Claims.</span>
                </div>
                <Link to="/claims" className="btn btn-primary btn-block">
                  View my claim
                  <ArrowRight size={16} />
                </Link>
              </>
            )}

            {!isOwner && activeClaim?.status === 'pending' && (
              <>
                <div className="notice-box notice-warning">
                  <Clock3 size={18} aria-hidden="true" />
                  <span>
                    Your {claimNoun} is pending admin review. Reference: <strong>{activeClaim.reference}</strong>.
                  </span>
                </div>
                <Link to="/claims" className="btn btn-primary btn-block">
                  Track my claim
                  <ArrowRight size={16} />
                </Link>
              </>
            )}

            {!isOwner && !activeClaim && isResolved && (
              <>
                <p>
                  This listing is closed because the item has been returned to its owner. Browse
                  other items or report something you have lost.
                </p>
                <Link to={backPath} className="btn btn-outline btn-block">
                  Browse {isLost ? 'lost' : 'found'} items
                </Link>
              </>
            )}

            {!isOwner && !activeClaim && !isResolved && (
              <>
                <p>
                  {isLost
                    ? 'If you found this item, let us know where and when. A campus admin will connect you with the owner.'
                    : 'Think this belongs to you? Send a claim with a detail only the real owner would know.'}
                </p>
                <button type="button" className="btn btn-primary btn-lg btn-block" onClick={openClaimModal}>
                  {isLost ? <PackageCheck size={18} /> : <Send size={18} />}
                  {isLost ? 'I Found This Item' : 'Claim Item'}
                </button>
                <p className="claim-panel-note">
                  <ShieldCheck size={15} aria-hidden="true" />
                  Reviewed by a campus admin before any handover
                </p>
              </>
            )}
          </section>

          <section className="panel reporter-panel" aria-labelledby="reporter-heading">
            <h3 id="reporter-heading">Reported by</h3>
            <div className="reporter-block">
              <span className="avatar avatar-lg" aria-hidden="true">
                {getInitials(item.reporterName)}
              </span>
              <div>
                <strong>{item.reporterName}</strong>
                <small>{isLost ? 'Owner / reporter' : 'Finder'} · Student account</small>
              </div>
            </div>
            <p className="muted-note">
              For everyone’s safety, contact details are not shown publicly. Handovers are arranged
              through the Student Centre once a claim is approved.
            </p>
          </section>

          <section className="panel activity-panel" aria-labelledby="activity-heading">
            <h3 id="activity-heading">Claim activity</h3>
            {itemClaims.length === 0 ? (
              <p className="muted-note">No claims have been submitted for this item yet.</p>
            ) : (
              <ul className="activity-list">
                {itemClaims.slice(0, 3).map((claim) => (
                  <li key={claim.id}>
                    {claim.claimantId === currentUser?.id ? (
                      <>
                        <strong>Your {claim.kind === 'ownership' ? 'claim' : 'response'}</strong>
                        <span>{formatDateTime(claim.createdAt)}</span>
                      </>
                    ) : (
                      <>
                        <strong>Student {claim.reference.slice(-4)}</strong>
                        <span>Submitted {formatRelative(claim.createdAt)}</span>
                      </>
                    )}
                    <StatusBadge status={claim.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      <Modal
        open={claimOpen}
        onClose={closeClaimModal}
        title={isLost ? 'Tell us you found this item' : 'Claim this item'}
        subtitle={`${item.name} · ${item.location}`}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={closeClaimModal}>
              Cancel
            </button>
            <button type="submit" form="claim-form" className="btn btn-primary">
              <Send size={17} />
              {isLost ? 'Submit response' : 'Submit claim'}
            </button>
          </>
        }
      >
        <form id="claim-form" className="form-stack" onSubmit={handleClaimSubmit} noValidate>
          <div className="claim-item-summary">
            <img src={getItemImage(item)} alt="" />
            <div>
              <strong>{item.name}</strong>
              <small>
                {isLost ? 'Lost' : 'Found'} · {item.location} · {formatItemDate(item.date)}
              </small>
            </div>
          </div>

          <div className="alert alert-info">
            <Info size={18} aria-hidden="true" />
            <span>
              {isLost
                ? 'Describe where and when you found it, plus where you are keeping it safe. An admin will verify the details with the owner.'
                : 'Include a detail only the true owner would know — for example what is inside, a mark, a sticker or a name written on it.'}
            </span>
          </div>

          {claimError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{claimError}</span>
            </div>
          )}

          <Field
            label={isLost ? 'Your message to the owner and admin' : 'Why does this item belong to you?'}
            htmlFor="claim-message"
            error={fieldError}
            hint="Minimum 15 characters. Never share passwords, PINs or bank details."
          >
            <textarea
              id="claim-message"
              className="form-textarea"
              rows={5}
              maxLength={500}
              placeholder={
                isLost
                  ? 'Example: I found it near the library entrance at 2 pm and handed it to the front desk…'
                  : 'Example: The wallet has a photo of my dog in the clear ID slot and a library receipt inside…'
              }
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                if (fieldError) setFieldError('');
                if (claimError) setClaimError('');
              }}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={
                fieldError ? 'claim-message-error' : 'claim-message-hint'
              }
            />
          </Field>
          <div className="char-count">{message.length} / 500 characters</div>
          <p className="claim-privacy-note">
            <UserRound size={15} aria-hidden="true" />
            Only campus admins and the item’s reporter can see your response details.
          </p>
        </form>
      </Modal>
    </div>
  );
}
