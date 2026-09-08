import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { 
  GraduationCap, 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck, 
  Send, 
  Inbox,
  Sparkles
} from 'lucide-react';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/dashboard';

  const { signUp, isAuthenticated, resendVerificationEmail } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendSent, setResendSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  // If already authenticated, redirect
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { score: 0, label: '', color: '' };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) return { score: 25, label: 'Weak', color: '#f43f5e' };
    if (score === 2 || score === 3) return { score: 65, label: 'Medium', color: '#f59e0b' };
    return { score: 100, label: 'Strong', color: '#10b981' };
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim() || !email.trim() || !password) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify and try again.');
      return;
    }

    if (!agreeTerms) {
      setErrorMessage('Please agree to the CampusStudy Honor Code & Terms.');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await signUp(name, email, password);

      if (!res.success) {
        setErrorMessage(res.error || 'Failed to create student account.');
      } else if (res.message) {
        // Supabase requires email verification
        setRegisteredEmail(email.trim());
        setConfirmationSent(true);
        showToast('Confirmation Link Sent!', 'Check your email inbox to activate your account.', 'info');
      } else {
        // Immediate session created without confirmation requirement
        navigate(redirectTo, { replace: true });
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred during signup.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    const targetEmail = registeredEmail || email;
    if (!targetEmail) return;

    try {
      setIsResending(true);
      const res = await resendVerificationEmail(targetEmail);
      if (res.success) {
        setResendSent(true);
      } else {
        showToast('Resend Failed', res.error || 'Could not send verification email.', 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 140px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 1rem',
        position: 'relative'
      }}
    >
      {/* Background Glow */}
      <div
        style={{
          position: 'absolute',
          top: '15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '520px',
          height: '380px',
          background: 'radial-gradient(ellipse at center, rgba(6, 182, 212, 0.16) 0%, rgba(99, 102, 241, 0.08) 50%, transparent 70%)',
          filter: 'blur(50px)',
          zIndex: 0,
          pointerEvents: 'none'
        }}
      />

      {/* Main Card */}
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '500px',
          borderRadius: 'var(--radius-xl)',
          padding: '2.5rem 2.25rem',
          border: '1px solid var(--border-glass)',
          boxShadow: 'var(--shadow-lg), 0 0 50px rgba(6, 182, 212, 0.1)',
          position: 'relative',
          zIndex: 1,
          animation: 'fadeInUp 0.4s ease-out'
        }}
      >
        {/* State 1: Email Confirmation Alert View */}
        {confirmationSent ? (
          <div style={{ textAlign: 'center', animation: 'fadeIn 0.3s ease-out' }}>
            {/* Animated Mail Sent Icon */}
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.2), rgba(99, 102, 241, 0.25))',
                border: '2px solid rgba(6, 182, 212, 0.4)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-secondary)',
                boxShadow: '0 8px 30px rgba(6, 182, 212, 0.25)',
                marginBottom: '1.25rem'
              }}
            >
              <Inbox size={34} color="#06b6d4" />
            </div>

            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
              Confirm Your Email
            </h1>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '1.25rem' }}>
              We have sent a verification link to your email address:
            </p>

            {/* Email Address Highlight Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.6rem 1.1rem',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(99, 102, 241, 0.12)',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                color: 'var(--text-primary)',
                fontWeight: 700,
                fontSize: '0.95rem',
                marginBottom: '1.5rem',
                wordBreak: 'break-all'
              }}
            >
              <Mail size={16} color="#818cf8" />
              <span>{registeredEmail}</span>
            </div>

            {/* Step-by-step instructions box */}
            <div
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.1rem 1.25rem',
                textAlign: 'left',
                border: '1px solid var(--border-subtle)',
                marginBottom: '1.75rem',
                fontSize: '0.86rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.6
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', marginBottom: '0.6rem' }}>
                <CheckCircle2 size={17} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Open your email client and check your inbox.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', marginBottom: '0.6rem' }}>
                <CheckCircle2 size={17} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Click the <strong>Confirm your email</strong> link in the message.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                <CheckCircle2 size={17} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Return to CampusStudy and log in to start collaborating!</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link
                to={`/login?redirectTo=${encodeURIComponent(redirectTo)}`}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '0.85rem 1.5rem',
                  fontSize: '1rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <span>Proceed to Sign In</span>
                <ArrowRight size={18} />
              </Link>

              <button
                type="button"
                onClick={handleResend}
                disabled={isResending || resendSent}
                className="btn btn-secondary"
                style={{
                  width: '100%',
                  padding: '0.65rem 1.25rem',
                  fontSize: '0.88rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem'
                }}
              >
                <Send size={15} />
                <span>{resendSent ? 'Confirmation Link Resent ✓' : isResending ? 'Sending...' : 'Resend Confirmation Email'}</span>
              </button>
            </div>

            <p style={{ marginTop: '1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Didn't receive the email? Make sure to check your <strong>Spam</strong> or <strong>Promotions</strong> folder.
            </p>
          </div>
        ) : (
          /* State 2: Regular Sign Up Form */
          <>
            {/* Header / Brand */}
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, var(--accent-secondary), var(--accent-primary))',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 6px 20px rgba(6, 182, 212, 0.4)',
                  marginBottom: '1rem'
                }}
              >
                <GraduationCap size={30} />
              </div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.35rem' }}>
                Join CampusStudy
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Create your free student account & study together
              </p>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div
                style={{
                  backgroundColor: 'rgba(244, 63, 94, 0.12)',
                  border: '1px solid rgba(244, 63, 94, 0.3)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem 1rem',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  color: 'var(--accent-rose)',
                  fontSize: '0.85rem',
                  lineHeight: 1.4
                }}
              >
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <span style={{ fontWeight: 600 }}>Registration error: </span>
                  {errorMessage}
                </div>
              </div>
            )}

            {/* Signup Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Full Name Field */}
              <div>
                <label
                  htmlFor="signup-name"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    marginBottom: '0.45rem',
                    color: 'var(--text-primary)'
                  }}
                >
                  Full Name
                </label>
                <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '14px',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      pointerEvents: 'none',
                      zIndex: 2
                    }}
                  >
                    <User size={18} />
                  </div>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    placeholder="e.g. Maya Lin"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-control"
                    style={{
                      paddingLeft: '44px',
                      width: '100%'
                    }}
                  />
                </div>
              </div>

              {/* University Email Field */}
              <div>
                <label
                  htmlFor="signup-email"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    marginBottom: '0.45rem',
                    color: 'var(--text-primary)'
                  }}
                >
                  University / Student Email
                </label>
                <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '14px',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      pointerEvents: 'none',
                      zIndex: 2
                    }}
                  >
                    <Mail size={18} />
                  </div>
                  <input
                    id="signup-email"
                    type="email"
                    required
                    placeholder="name@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-control"
                    style={{
                      paddingLeft: '44px',
                      width: '100%'
                    }}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="signup-password"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    marginBottom: '0.45rem',
                    color: 'var(--text-primary)'
                  }}
                >
                  Create Password
                </label>
                <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '14px',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      pointerEvents: 'none',
                      zIndex: 2
                    }}
                  >
                    <Lock size={18} />
                  </div>
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-control"
                    style={{
                      paddingLeft: '44px',
                      paddingRight: '44px',
                      width: '100%'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '6px',
                      zIndex: 2
                    }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {password && (
                  <div style={{ marginTop: '0.5rem' }}>
                    <div
                      style={{
                        height: '4px',
                        borderRadius: '2px',
                        backgroundColor: 'var(--border-subtle)',
                        overflow: 'hidden',
                        marginBottom: '0.25rem'
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${strength.score}%`,
                          backgroundColor: strength.color,
                          transition: 'all 0.3s ease'
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Strength</span>
                      <span style={{ color: strength.color, fontWeight: 600 }}>{strength.label}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="signup-confirm-password"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    marginBottom: '0.45rem',
                    color: 'var(--text-primary)'
                  }}
                >
                  Confirm Password
                </label>
                <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '14px',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      pointerEvents: 'none',
                      zIndex: 2
                    }}
                  >
                    <ShieldCheck size={18} />
                  </div>
                  <input
                    id="signup-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input-control"
                    style={{
                      paddingLeft: '44px',
                      paddingRight: '44px',
                      width: '100%',
                      borderColor: confirmPassword && password !== confirmPassword ? 'var(--accent-rose)' : undefined
                    }}
                  />
                </div>
              </div>

              {/* Terms Agreement */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', marginTop: '0.25rem' }}>
                <input
                  type="checkbox"
                  id="agree-terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  style={{
                    width: '16px',
                    height: '16px',
                    accentColor: 'var(--accent-primary)',
                    cursor: 'pointer',
                    marginTop: '3px'
                  }}
                />
                <label
                  htmlFor="agree-terms"
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    lineHeight: 1.35
                  }}
                >
                  I agree to the <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Academic Honor Code</span> and Privacy Policy.
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '0.85rem 1.5rem',
                  fontSize: '1rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  marginTop: '0.5rem',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer'
                }}
              >
                {isSubmitting ? (
                  <>
                    <span
                      style={{
                        width: '18px',
                        height: '18px',
                        border: '2px solid rgba(255,255,255,0.3)',
                        borderTopColor: '#ffffff',
                        borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite'
                      }}
                    />
                    <span>Creating Student Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Free Account</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* Footer Navigation Switcher */}
            <div
              style={{
                marginTop: '1.5rem',
                textAlign: 'center',
                fontSize: '0.9rem',
                color: 'var(--text-secondary)'
              }}
            >
              <span>Already have an account? </span>
              <Link
                to={redirectTo !== '/dashboard' ? `/login?redirectTo=${encodeURIComponent(redirectTo)}` : '/login'}
                style={{
                  color: 'var(--accent-primary)',
                  fontWeight: 700,
                  textDecoration: 'none'
                }}
              >
                Sign in
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
