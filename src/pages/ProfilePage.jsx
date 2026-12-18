import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  ClipboardList,
  Eye,
  GraduationCap,
  Hash,
  LogOut,
  Mail,
  PackagePlus,
  PackageSearch,
  Pencil,
  PlusCircle,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import Field from '../components/ui/Field';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge, { getAvailability } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import {
  formatDateShort,
  formatItemDate,
  formatRelative,
  getInitials,
} from '../utils/helpers';
import { getItemImage } from '../utils/itemImages';
import {
  validateFullName,
  validateRegistrationNumber,
  validateUniversityEmail,
} from '../utils/validation';

const PROFILE_FIELD_IDS = {
  fullName: 'profile-fullname',
  email: 'profile-email',
  regNo: 'profile-regno',
};

export default function ProfilePage() {
  const { currentUser, updateProfile, logout } = useAuth();
  const { items, claims, deleteItem, syncUserReferences } = useData();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [regNo, setRegNo] = useState(currentUser?.regNo || '');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const myItems = useMemo(
    () =>
      items
        .filter((item) => item.reporterId === currentUser?.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [items, currentUser],
  );

  const activeReportCount = myItems.filter((item) => item.status === 'active').length;

  const myClaims = useMemo(
    () =>
      claims
        .filter((claim) => claim.claimantId === currentUser?.id)
        .map((claim) => ({ claim, item: items.find((item) => item.id === claim.itemId) }))
        .filter((entry) => Boolean(entry.item))
        .sort((a, b) => new Date(b.claim.createdAt).getTime() - new Date(a.claim.createdAt).getTime()),
    [claims, items, currentUser],
  );

  const approvedClaims = myClaims.filter(({ claim }) => claim.status === 'approved').length;
  const joinedLabel = currentUser?.createdAt
    ? formatDateShort(currentUser.createdAt)
    : 'Recently';

  function startEditing() {
    setFullName(currentUser.fullName);
    setEmail(currentUser.email);
    setRegNo(currentUser.regNo);
    setErrors({});
    setFormError('');
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setErrors({});
    setFormError('');
  }

  function clearError(field) {
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: '' }));
    if (formError) setFormError('');
  }

  function handleProfileSave(event) {
    event.preventDefault();
    const nextErrors = {
      fullName: validateFullName(fullName),
      email: validateUniversityEmail(email),
      regNo: validateRegistrationNumber(regNo),
    };
    setErrors(nextErrors);
    setFormError('');

    const firstInvalid = Object.keys(PROFILE_FIELD_IDS).find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(PROFILE_FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    const result = updateProfile({ fullName: fullName.trim(), email: email.trim(), regNo: regNo.trim() });
    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    syncUserReferences(result.user);
    setEditing(false);
    addToast('Profile updated successfully. Your reports now show your new details.', 'success');
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    const result = deleteItem(deleteTarget.id);
    if (!result.ok) {
      addToast(result.error, 'error');
      setDeleteTarget(null);
      return;
    }
    addToast(`"${deleteTarget.name}" was deleted from your reports.`, 'success');
    setDeleteTarget(null);
  }

  function handleLogout() {
    logout();
    addToast('You have been logged out. See you soon!', 'info');
    navigate('/', { replace: true });
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="My account"
        title="My Profile"
        description="Manage your student details and review everything you have reported or claimed."
        actions={
          <>
            {!editing && (
              <button type="button" className="btn btn-outline" onClick={startEditing}>
                <Pencil size={16} />
                Edit profile
              </button>
            )}
            <button type="button" className="btn btn-ghost btn-danger-ghost" onClick={handleLogout}>
              <LogOut size={16} />
              Log out
            </button>
          </>
        }
      />

      <section className="profile-card panel">
        <div className="profile-header">
          <span className="profile-avatar" aria-hidden="true">
            {getInitials(currentUser?.fullName)}
          </span>
          <div className="profile-identity">
            <span className="verified-chip">
              <GraduationCap size={14} aria-hidden="true" />
              Verified student
            </span>
            <h2>{currentUser?.fullName}</h2>
            <p>{currentUser?.email}</p>
          </div>
          <div className="profile-mini-stats">
            <div>
              <strong>{myItems.length}</strong>
              <span>Reported items</span>
            </div>
            <div>
              <strong>{activeReportCount}</strong>
              <span>Active reports</span>
            </div>
            <div>
              <strong>{myClaims.length}</strong>
              <span>Total claims</span>
            </div>
            <div>
              <strong>{approvedClaims}</strong>
              <span>Approved</span>
            </div>
          </div>
        </div>

        {editing ? (
          <form className="profile-form" onSubmit={handleProfileSave} noValidate>
            <div className="profile-form-head">
              <div>
                <h3>Edit student information</h3>
                <p>Changes also update the reporter or claimant name shown on your existing records.</p>
              </div>
            </div>

            {formError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div className="form-row form-row-3">
              <Field label="Full name" htmlFor="profile-fullname" error={errors.fullName}>
                <input
                  id="profile-fullname"
                  className="form-input"
                  type="text"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    clearError('fullName');
                  }}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'profile-fullname-error' : undefined}
                />
              </Field>

              <Field label="University email" htmlFor="profile-email" error={errors.email}>
                <input
                  id="profile-email"
                  className="form-input"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    clearError('email');
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'profile-email-error' : undefined}
                />
              </Field>

              <Field
                label="Registration number"
                htmlFor="profile-regno"
                error={errors.regNo}
              >
                <input
                  id="profile-regno"
                  className="form-input"
                  type="text"
                  value={regNo}
                  onChange={(event) => {
                    setRegNo(event.target.value);
                    clearError('regNo');
                  }}
                  aria-invalid={Boolean(errors.regNo)}
                  aria-describedby={errors.regNo ? 'profile-regno-error' : undefined}
                />
              </Field>
            </div>

            <div className="profile-form-actions">
              <button type="button" className="btn btn-outline" onClick={cancelEditing}>
                <X size={16} />
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <Save size={16} />
                Save changes
              </button>
            </div>
          </form>
        ) : (
          <dl className="profile-info-grid">
            <div>
              <dt>
                <Mail size={16} aria-hidden="true" />
                University email
              </dt>
              <dd>{currentUser?.email}</dd>
            </div>
            <div>
              <dt>
                <Hash size={16} aria-hidden="true" />
                Registration number
              </dt>
              <dd>{currentUser?.regNo}</dd>
            </div>
            <div>
              <dt>
                <GraduationCap size={16} aria-hidden="true" />
                Account type
              </dt>
              <dd>Student account</dd>
            </div>
            <div>
              <dt>
                <CalendarDays size={16} aria-hidden="true" />
                Member since
              </dt>
              <dd>{joinedLabel}</dd>
            </div>
          </dl>
        )}
      </section>

      <div className="profile-columns">
        <section className="panel profile-panel" aria-labelledby="my-reports-heading">
          <div className="panel-head">
            <div>
              <h2 id="my-reports-heading">My reported items</h2>
              <p>View, edit or remove listings you created.</p>
            </div>
            <span className="count-chip">{myItems.length}</span>
          </div>

          {myItems.length > 0 ? (
            <div className="my-report-list">
              {myItems.map((item) => {
                const isLost = item.type === 'lost';
                return (
                  <article className="my-report-row" key={item.id}>
                    <Link to={`/items/${item.id}`} className="my-report-thumb" aria-label={`View ${item.name}`}>
                      <img src={getItemImage(item)} alt="" />
                    </Link>
                    <div className="my-report-copy">
                      <div className="my-report-title">
                        <h3>{item.name}</h3>
                        <StatusBadge status={getAvailability(item, claims)} />
                      </div>
                      <p className="my-report-meta">
                        <span className={`mini-type mini-type-${isLost ? 'lost' : 'found'}`}>
                          {isLost ? 'Lost' : 'Found'}
                        </span>
                        {item.category} · {item.location} · {formatItemDate(item.date)}
                      </p>
                      <p className="my-report-updated">Updated {formatRelative(item.updatedAt)}</p>
                    </div>
                    <div className="my-report-actions">
                      <Link to={`/items/${item.id}`} className="btn btn-outline btn-sm">
                        <Eye size={15} />
                        View
                      </Link>
                      <Link to={`/edit-item/${item.id}`} className="btn btn-outline btn-sm">
                        <Pencil size={15} />
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={PackageSearch}
              title="You have not reported any items"
              description="Lost something or found something? Create a report and it will show up here so you can manage it."
              action={
                <>
                  <Link to="/report/lost" className="btn btn-primary">
                    <PlusCircle size={16} />
                    Report lost item
                  </Link>
                  <Link to="/report/found" className="btn btn-outline">
                    <PackagePlus size={16} />
                    Report found item
                  </Link>
                </>
              }
            />
          )}
        </section>

        <aside className="profile-side-col">
          <section className="panel profile-panel" aria-labelledby="profile-claims-heading">
            <div className="panel-head">
              <div>
                <h2 id="profile-claims-heading">My claims</h2>
                <p>A quick look at your latest claim activity.</p>
              </div>
              <span className="count-chip">{myClaims.length}</span>
            </div>

            {myClaims.length > 0 ? (
              <div className="profile-claim-list">
                {myClaims.slice(0, 4).map(({ claim, item }) => (
                  <Link key={claim.id} to={`/items/${item.id}`} className="profile-claim-row">
                    <img src={getItemImage(item)} alt="" className="profile-claim-thumb" />
                    <span className="profile-claim-copy">
                      <strong>{item.name}</strong>
                      <small>
                        {claim.reference} · {formatRelative(claim.createdAt)}
                      </small>
                      <StatusBadge status={claim.status} />
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mini-empty">
                <span className="mini-empty-icon" aria-hidden="true">
                  <ClipboardList size={22} />
                </span>
                <strong>No claims yet</strong>
                <p>Found something that belongs to you? Open the listing and submit a claim.</p>
                <Link to="/found" className="btn btn-outline btn-sm">
                  Browse found items
                </Link>
              </div>
            )}

            <Link to="/claims" className="panel-link">
              Open My Claims <ArrowRight size={15} />
            </Link>
          </section>

          <div className="tip-card tip-card-stack">
            <strong>Account safety</strong>
            <p>
              CampusFind is a course demo, so your account is stored only in this browser. Avoid
              reusing a real password when registering.
            </p>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete this report?"
        message={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently removed from CampusFind. Any claims linked to this report will also be removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete report"
        cancelLabel="Keep report"
      />
    </div>
  );
}
