import { AlertCircle } from 'lucide-react';

// A small wrapper that keeps labels, hints and error messages consistent
// across every form in the app.
export default function Field({ label, htmlFor, error, hint, optional, children, className = '' }) {
  return (
    <div className={`form-field ${error ? 'has-error' : ''} ${className}`.trim()}>
      <label className="form-label" htmlFor={htmlFor}>
        {label}
        {optional && <span className="optional-tag">Optional</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="form-hint" id={`${htmlFor}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="form-error" id={`${htmlFor}-error`} role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
