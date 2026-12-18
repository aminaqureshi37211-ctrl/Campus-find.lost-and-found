import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Info,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import AuthShell from '../components/layout/AuthShell';
import Field from '../components/ui/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EMAIL_PATTERN, validateConfirmPassword, validatePassword, validateUniversityEmail } from '../utils/validation';

const DEMO_ACCOUNTS = {
  student: { email: 'student@campus.edu', password: 'student123' },
  admin: { email: 'admin@campus.edu', password: 'admin123' },
};

export default function LoginPage() {
  const { users, login, resetPassword } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const adminHint = new URLSearchParams(location.search).get('admin') === '1';

  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');

  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetErrors, setResetErrors] = useState({});
  const [resetError, setResetError] = useState('');

  const requestedPath = location.state?.from;

  function redirectAfterLogin(user) {
    if (user.role === 'admin') {
      const target = requestedPath && requestedPath.startsWith('/admin') ? requestedPath : '/admin';
      navigate(target, { replace: true });
      return;
    }
    const target = requestedPath && !requestedPath.startsWith('/admin') ? requestedPath : '/dashboard';
    navigate(target, { replace: true });
  }

  function handleLogin(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Please enter your university email.';
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address, like name@campus.edu.';
    }
    if (!password) {
      nextErrors.password = 'Please enter your password.';
    }

    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) return;

    const result = login(email, password, remember);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    addToast(`Welcome back, ${result.user.fullName.split(' ')[0]}!`, 'success');
    redirectAfterLogin(result.user);
  }

  function handleDemoLogin(role) {
    const account = DEMO_ACCOUNTS[role];
    const result = login(account.email, account.password, true);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormError('');
    addToast(
      role === 'admin'
        ? 'Logged in with the demo admin account.'
        : 'Logged in with the demo student account.',
      'success',
    );
    redirectAfterLogin(result.user);
  }

  function openForgotPassword() {
    setMode('forgot');
    setResetStep(1);
    setResetEmail(email);
    setResetErrors({});
    setResetError('');
    setFormError('');
    setNotice('');
  }

  function backToLogin() {
    setMode('login');
    setResetErrors({});
    setResetError('');
    setResetStep(1);
  }

  function handleResetLookup(event) {
    event.preventDefault();
    const emailError = validateUniversityEmail(resetEmail);
    if (emailError) {
      setResetErrors({ email: emailError });
      return;
    }
    const account = users.find(
      (user) => user.email.toLowerCase() === resetEmail.trim().toLowerCase(),
    );
    if (!account) {
      setResetError(
        'No CampusFind account was found with that university email. Check the address or create a new account.',
      );
      setResetErrors({});
      return;
    }
    setResetError('');
    setResetErrors({});
    setResetStep(2);
  }

  function handleResetSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const passwordError = validatePassword(newPassword);
    if (passwordError) nextErrors.newPassword = passwordError;
    const confirmError = validateConfirmPassword(newPassword, confirmNewPassword);
    if (confirmError) nextErrors.confirmNewPassword = confirmError;
    setResetErrors(nextErrors);
    setResetError('');
    if (Object.keys(nextErrors).length > 0) return;

    const result = resetPassword(resetEmail, newPassword);
    if (!result.ok) {
      setResetError(result.error);
      return;
    }

    setEmail(resetEmail.trim());
    setPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setResetStep(1);
    setMode('login');
    setNotice('Your password has been updated. Log in with your new password.');
    addToast('Password updated successfully. You can log in now.', 'success');
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Good to see you again."
      description="Log in to track your reports, review claim updates and browse the latest items found around campus."
      highlights={[
        'See every claim update in one place',
        'Get notified when matching items are reported',
        'Report a lost or found item in under a minute',
      ]}
    >
      <div className="auth-card">
        {mode === 'login' ? (
          <>
            <div className="auth-heading">
              <h2>Log in to CampusFind</h2>
              <p>Use your university account details to continue.</p>
            </div>

            {notice && (
              <div className="alert alert-info" role="status">
                <Info size={18} aria-hidden="true" />
                <span>{notice}</span>
              </div>
            )}
            {adminHint && !notice && (
              <div className="alert alert-info" role="status">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>Admin area: use the <strong>Admin demo</strong> button below to sign in.</span>
              </div>
            )}
            {formError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <form className="form-stack" onSubmit={handleLogin} noValidate>
              <Field label="University email" htmlFor="login-email" error={errors.email}>
                <div className="input-wrap">
                  <Mail size={18} aria-hidden="true" />
                  <input
                    id="login-email"
                    className="form-input"
                    type="email"
                    autoComplete="email"
                    placeholder="name@campus.edu"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setErrors((previous) => ({ ...previous, email: '' }));
                      setFormError('');
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'login-email-error' : undefined}
                  />
                </div>
              </Field>

              <Field label="Password" htmlFor="login-password" error={errors.password}>
                <div className="input-wrap has-trailing">
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input
                    id="login-password"
                    className="form-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setErrors((previous) => ({ ...previous, password: '' }));
                      setFormError('');
                    }}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'login-password-error' : undefined}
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

              <div className="form-between">
                <label className="check-row" htmlFor="login-remember">
                  <input
                    id="login-remember"
                    type="checkbox"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                  />
                  <span>Remember me on this device</span>
                </label>
                <button type="button" className="link-btn" onClick={openForgotPassword}>
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="btn btn-primary btn-lg btn-block">
                Log in
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="demo-panel">
              <div className="demo-panel-head">
                <strong>Demo access</strong>
                <span>One click — no sign-up needed</span>
              </div>
              <div className="demo-grid">
                <button
                  type="button"
                  className="demo-account"
                  onClick={() => handleDemoLogin('student')}
                >
                  <span className="demo-account-icon" aria-hidden="true">
                    <GraduationCap size={19} />
                  </span>
                  <span className="demo-account-copy">
                    <strong>Student demo</strong>
                    <small>student@campus.edu · student123</small>
                  </span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`demo-account demo-account-admin${adminHint ? ' is-highlighted' : ''}`}
                  onClick={() => handleDemoLogin('admin')}
                >
                  <span className="demo-account-icon" aria-hidden="true">
                    <ShieldCheck size={19} />
                  </span>
                  <span className="demo-account-copy">
                    <strong>Admin demo</strong>
                    <small>admin@campus.edu · admin123</small>
                  </span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
              <p className="demo-note">
                Demo credentials are shown for this course project only. Data stays in this browser.
              </p>
            </div>

            <p className="auth-switch">
              New to CampusFind? <Link to="/register">Create an account</Link>
            </p>
          </>
        ) : (
          <>
            <div className="auth-heading">
              <span className="step-pill">Step {resetStep} of 2</span>
              <h2>Reset your password</h2>
              <p>
                {resetStep === 1
                  ? 'Enter the university email linked to your account.'
                  : `Choose a new password for ${resetEmail.trim()}.`}
              </p>
            </div>

            {resetError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{resetError}</span>
              </div>
            )}

            {resetStep === 1 ? (
              <form className="form-stack" onSubmit={handleResetLookup} noValidate>
                <Field
                  label="University email"
                  htmlFor="reset-email"
                  error={resetErrors.email}
                  hint="For the demo, use student@campus.edu or admin@campus.edu."
                >
                  <div className="input-wrap">
                    <Mail size={18} aria-hidden="true" />
                    <input
                      id="reset-email"
                      className="form-input"
                      type="email"
                      autoComplete="email"
                      placeholder="name@campus.edu"
                      value={resetEmail}
                      onChange={(event) => {
                        setResetEmail(event.target.value);
                        setResetErrors({});
                        setResetError('');
                      }}
                      aria-invalid={Boolean(resetErrors.email)}
                      aria-describedby={
                        resetErrors.email ? 'reset-email-error' : 'reset-email-hint'
                      }
                    />
                  </div>
                </Field>

                <button type="submit" className="btn btn-primary btn-lg btn-block">
                  Continue
                  <ArrowRight size={18} />
                </button>
                <button type="button" className="btn btn-ghost btn-block" onClick={backToLogin}>
                  <ArrowLeft size={17} />
                  Back to log in
                </button>
              </form>
            ) : (
              <form className="form-stack" onSubmit={handleResetSubmit} noValidate>
                <div className="alert alert-success" role="status">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>Account found. You can now set a new password.</span>
                </div>

                <Field
                  label="New password"
                  htmlFor="reset-new-password"
                  error={resetErrors.newPassword}
                  hint="At least 8 characters, including a letter and a number."
                >
                  <div className="input-wrap has-trailing">
                    <LockKeyhole size={18} aria-hidden="true" />
                    <input
                      id="reset-new-password"
                      className="form-input"
                      type={showResetPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Create a new password"
                      value={newPassword}
                      onChange={(event) => {
                        setNewPassword(event.target.value);
                        setResetErrors((previous) => ({ ...previous, newPassword: '' }));
                      }}
                      aria-invalid={Boolean(resetErrors.newPassword)}
                      aria-describedby={
                        resetErrors.newPassword
                          ? 'reset-new-password-error'
                          : 'reset-new-password-hint'
                      }
                    />
                    <button
                      type="button"
                      className="input-trailing-btn"
                      onClick={() => setShowResetPassword((value) => !value)}
                      aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                    >
                      {showResetPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </Field>

                <Field
                  label="Confirm new password"
                  htmlFor="reset-confirm-password"
                  error={resetErrors.confirmNewPassword}
                >
                  <div className="input-wrap">
                    <LockKeyhole size={18} aria-hidden="true" />
                    <input
                      id="reset-confirm-password"
                      className="form-input"
                      type={showResetPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Retype your new password"
                      value={confirmNewPassword}
                      onChange={(event) => {
                        setConfirmNewPassword(event.target.value);
                        setResetErrors((previous) => ({ ...previous, confirmNewPassword: '' }));
                      }}
                      aria-invalid={Boolean(resetErrors.confirmNewPassword)}
                      aria-describedby={
                        resetErrors.confirmNewPassword
                          ? 'reset-confirm-password-error'
                          : undefined
                      }
                    />
                  </div>
                </Field>

                <button type="submit" className="btn btn-primary btn-lg btn-block">
                  Update password
                  <CheckCircle2 size={18} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-block"
                  onClick={() => {
                    setResetStep(1);
                    setResetError('');
                    setResetErrors({});
                  }}
                >
                  <ArrowLeft size={17} />
                  Use a different email
                </button>
              </form>
            )}

            <p className="auth-switch">
              Remembered your password?{' '}
              <button type="button" className="link-btn" onClick={backToLogin}>
                Back to log in
              </button>
            </p>
          </>
        )}
      </div>
    </AuthShell>
  );
}
