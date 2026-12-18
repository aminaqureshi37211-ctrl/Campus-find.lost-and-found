import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Hash,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';
import AuthShell from '../components/layout/AuthShell';
import Field from '../components/ui/Field';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import {
  validateConfirmPassword,
  validateFullName,
  validatePassword,
  validateRegistrationNumber,
  validateUniversityEmail,
} from '../utils/validation';

const FIELD_IDS = {
  fullName: 'reg-fullname',
  email: 'reg-email',
  regNo: 'reg-regno',
  password: 'reg-password',
  confirmPassword: 'reg-confirm',
};

export default function RegisterPage() {
  const { register } = useAuth();
  const { sendWelcomeNotification } = useData();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [regNo, setRegNo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  function clearError(field) {
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: '' }));
    }
    if (formError) setFormError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {
      fullName: validateFullName(fullName),
      email: validateUniversityEmail(email),
      regNo: validateRegistrationNumber(regNo),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    };

    setErrors(nextErrors);
    setFormError('');

    const firstInvalid = Object.keys(FIELD_IDS).find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    const result = register({
      fullName: fullName.trim(),
      email: email.trim(),
      regNo: regNo.trim(),
      password,
    });

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    sendWelcomeNotification(result.user);
    addToast(`Welcome to CampusFind, ${result.user.fullName.split(' ')[0]}! Your account is ready.`, 'success');
    navigate('/dashboard', { replace: true });
  }

  const hasMinLength = password.length >= 8;
  const hasLetterAndNumber = /[A-Za-z]/.test(password) && /\d/.test(password);
  const passwordsMatch = confirmPassword.length > 0 && confirmPassword === password;

  return (
    <AuthShell
      eyebrow="Join CampusFind"
      title="Lost it? Found it? Let's sort it out together."
      description="Create your student account to report items, submit claims and get helpful updates when something matching turns up."
      highlights={[
        'Report lost and found items with photos',
        'Search by item name, category and campus location',
        'Track every claim from submission to collection',
      ]}
    >
      <div className="auth-card auth-card-wide">
        <div className="auth-heading">
          <h2>Create your student account</h2>
          <p>It only takes a minute. All fields are required.</p>
        </div>

        {formError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-row form-row-2">
            <Field label="Full name" htmlFor="reg-fullname" error={errors.fullName}>
              <div className="input-wrap">
                <UserRound size={18} aria-hidden="true" />
                <input
                  id="reg-fullname"
                  className="form-input"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Maya Johnson"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    clearError('fullName');
                  }}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'reg-fullname-error' : undefined}
                />
              </div>
            </Field>

            <Field
              label="Student registration number"
              htmlFor="reg-regno"
              error={errors.regNo}
              hint="As shown on your student ID, e.g. UG/2023/0142."
            >
              <div className="input-wrap">
                <Hash size={18} aria-hidden="true" />
                <input
                  id="reg-regno"
                  className="form-input"
                  type="text"
                  autoComplete="off"
                  placeholder="UG/2023/0142"
                  value={regNo}
                  onChange={(event) => {
                    setRegNo(event.target.value);
                    clearError('regNo');
                  }}
                  aria-invalid={Boolean(errors.regNo)}
                  aria-describedby={errors.regNo ? 'reg-regno-error' : 'reg-regno-hint'}
                />
              </div>
            </Field>
          </div>

          <Field
            label="University email"
            htmlFor="reg-email"
            error={errors.email}
            hint="Use your university address ending in .edu, .edu.ng or .ac.uk."
          >
            <div className="input-wrap">
              <Mail size={18} aria-hidden="true" />
              <input
                id="reg-email"
                className="form-input"
                type="email"
                autoComplete="email"
                placeholder="name@campus.edu"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearError('email');
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'reg-email-error' : 'reg-email-hint'}
              />
            </div>
          </Field>

          <div className="form-row form-row-2">
            <Field
              label="Password"
              htmlFor="reg-password"
              error={errors.password}
              hint="At least 8 characters, including a letter and a number."
            >
              <div className="input-wrap has-trailing">
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  id="reg-password"
                  className="form-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearError('password');
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'reg-password-error' : 'reg-password-hint'}
                />
                <button
                  type="button"
                  className="input-trailing-btn"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>

            <Field
              label="Confirm password"
              htmlFor="reg-confirm"
              error={errors.confirmPassword}
            >
              <div className="input-wrap has-trailing">
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  id="reg-confirm"
                  className="form-input"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Retype your password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    clearError('confirmPassword');
                  }}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? 'reg-confirm-error' : undefined}
                />
                <button
                  type="button"
                  className="input-trailing-btn"
                  onClick={() => setShowConfirm((value) => !value)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>
          </div>

          <ul className="password-rules" aria-label="Password requirements">
            <li className={hasMinLength && hasLetterAndNumber ? 'is-met' : ''}>
              <span className="rule-check" aria-hidden="true">
                <Check size={12} />
              </span>
              8+ characters with a letter and a number
            </li>
            <li className={passwordsMatch ? 'is-met' : ''}>
              <span className="rule-check" aria-hidden="true">
                <Check size={12} />
              </span>
              Both passwords match
            </li>
          </ul>

          <p className="form-note">
            By creating an account you agree to use CampusFind honestly and only claim items that
            belong to you.
          </p>

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            Create account
            <ArrowRight size={18} />
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in instead</Link>
        </p>
      </div>
    </AuthShell>
  );
}
