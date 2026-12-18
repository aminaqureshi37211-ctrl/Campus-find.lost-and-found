import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export default function Logo({ variant = 'dark', to = '/', compact = false }) {
  const content = (
    <>
      <span className="logo-mark" aria-hidden="true">
        <Search size={19} strokeWidth={3} />
        <span className="logo-mark-dot" />
      </span>
      <span className="logo-copy">
        <span className="logo-name">
          Campus<span>Find</span>
        </span>
        {!compact && <span className="logo-sub">Lost &amp; Found Portal</span>}
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`brand brand-${variant}`} aria-label="CampusFind home">
        {content}
      </Link>
    );
  }

  return <div className={`brand brand-${variant}`}>{content}</div>;
}
