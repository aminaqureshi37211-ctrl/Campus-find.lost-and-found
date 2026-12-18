import { CheckCircle2, Clock3, PackageCheck, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  available: { label: 'Available', tone: 'success', icon: CheckCircle2 },
  active: { label: 'Active', tone: 'info', icon: Clock3 },
  'under-review': { label: 'Claim under review', tone: 'warning', icon: Clock3 },
  pending: { label: 'Pending review', tone: 'warning', icon: Clock3 },
  approved: { label: 'Approved', tone: 'success', icon: CheckCircle2 },
  rejected: { label: 'Rejected', tone: 'danger', icon: XCircle },
  returned: { label: 'Returned', tone: 'neutral', icon: PackageCheck },
  resolved: { label: 'Returned', tone: 'neutral', icon: PackageCheck },
};

export function getAvailability(item, claims = []) {
  if (!item) return 'active';
  if (item.status === 'resolved') return 'returned';
  if (item.type === 'found') {
    const hasPendingClaim = claims.some(
      (claim) => claim.itemId === item.id && claim.status === 'pending',
    );
    return hasPendingClaim ? 'under-review' : 'available';
  }
  return 'active';
}

export default function StatusBadge({ status, label, className = '' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.active;
  const Icon = config.icon;
  return (
    <span className={`badge badge-${config.tone} ${className}`.trim()}>
      <Icon size={13} aria-hidden="true" />
      {label || config.label}
    </span>
  );
}
