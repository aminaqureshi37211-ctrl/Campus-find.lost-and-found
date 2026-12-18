import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import Logo from '../ui/Logo';

export default function AuthShell({ eyebrow, title, description, highlights = [], children }) {
  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-aside">
          <div className="auth-aside-top">
            <Logo variant="light" to="/" />
            <Link to="/" className="auth-back">
              <ArrowLeft size={16} />
              Back to home
            </Link>
          </div>

          <div className="auth-aside-content">
            <span className="auth-eyebrow">
              <Sparkles size={14} />
              {eyebrow}
            </span>
            <h1>{title}</h1>
            <p>{description}</p>

            {highlights.length > 0 && (
              <ul className="auth-highlights">
                {highlights.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="auth-aside-note">
            <span className="auth-note-icon" aria-hidden="true">
              <ShieldCheck size={20} />
            </span>
            <div>
              <strong>Reviewed by campus admins</strong>
              <p>Every claim is checked before an item is handed over to its owner.</p>
            </div>
          </div>

          <span className="auth-orb auth-orb-one" aria-hidden="true" />
          <span className="auth-orb auth-orb-two" aria-hidden="true" />
        </aside>

        <main className="auth-main" id="main-content">
          <div className="auth-mobile-brand">
            <Logo to="/" />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
