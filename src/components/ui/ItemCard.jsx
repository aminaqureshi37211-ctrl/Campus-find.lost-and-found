import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { getItemImage } from '../../utils/itemImages';
import { formatItemDate, getInitials, truncate } from '../../utils/helpers';
import StatusBadge, { getAvailability } from './StatusBadge';

export default function ItemCard({ item, claims = [] }) {
  const status = getAvailability(item, claims);
  const isResolved = item.status === 'resolved';
  const isLost = item.type === 'lost';

  return (
    <Link
      to={`/items/${item.id}`}
      className={`item-card${isResolved ? ' is-resolved' : ''}`}
      aria-label={`View details for ${item.name}`}
    >
      <div className="item-card-media">
        <img src={getItemImage(item)} alt={item.name} loading="lazy" />
        <span className={`type-pill ${isLost ? 'type-pill-lost' : 'type-pill-found'}`}>
          {isLost ? 'Lost' : 'Found'}
        </span>
        <StatusBadge status={status} className="item-card-status" />
      </div>

      <div className="item-card-body">
        <span className="item-category">{item.category}</span>
        <h3>{item.name}</h3>
        <p className="item-card-desc">{truncate(item.description, 96)}</p>

        <div className="item-meta">
          <span>
            <MapPin size={15} aria-hidden="true" />
            {item.location}
          </span>
          <span>
            <CalendarDays size={15} aria-hidden="true" />
            {isLost ? 'Lost on ' : 'Found on '}
            {formatItemDate(item.date)}
          </span>
        </div>

        <div className="item-card-footer">
          <span className="reporter-mini">
            <span className="avatar avatar-xs" aria-hidden="true">
              {getInitials(item.reporterName)}
            </span>
            <span>
              <small>Reported by</small>
              {item.reporterName}
            </span>
          </span>
          <span className="item-card-link" aria-hidden="true">
            View <ArrowUpRight size={16} />
          </span>
        </div>
      </div>
    </Link>
  );
}
