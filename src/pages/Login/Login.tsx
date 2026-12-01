import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { superAdminAuthService } from '../../super-admin/services/superAdminAuthService';
import { validatePhoneNumber } from '../../utils/validation';
import { ENV } from '../../config/environment';
import { ApiError } from '../../services/apiClient';
import { UserRole } from '../../types/auth';
import { sanitizeRedirectUrl } from '../../utils/security';
import './Login.css';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, user, setPendingAuth, loginUser } = useAuth();

  // Determine initial role from query parameter or path
  const getInitialRole = (): UserRole => {
    if (location.pathname.includes('/super-admin') || searchParams.get('role') === 'super_admin') {
      return 'super_admin';
    }
    if (location.pathname.includes('/admin') || searchParams.get('role') === 'admin') {
      return 'admin';
    }
    return 'customer';
  };

  const rawRedirect = searchParams.get('redirect');
  const [activeRole, setActiveRole] = useState<UserRole>(getInitialRole);

  // Form states - clean defaults in production, with one-click demo fill available
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [superAdminEmail, setSuperAdminEmail] = useState<string>('');
  const [superAdminPassword, setSuperAdminPassword] = useState<string>('');
  const [superAdmin2FA, setSuperAdmin2FA] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // If already authenticated, redirect to their authoritative dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'super_admin') {
        navigate(sanitizeRedirectUrl(rawRedirect, '/super-admin/dashboard'), { replace: true });
      } else if (user.role === 'admin') {
        navigate(sanitizeRedirectUrl(rawRedirect, '/admin/dashboard'), { replace: true });
      } else {
        navigate(sanitizeRedirectUrl(rawRedirect, '/customer/dashboard'), { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate, rawRedirect]);

  // Update role if query param changes
  useEffect(() => {
    const role = searchParams.get('role');
    if (role === 'admin') setActiveRole('admin');
    else if (role === 'super_admin') setActiveRole('super_admin');
    else if (role === 'customer') setActiveRole('customer');
  }, [searchParams]);

  // Handle redirect after login strictly based on verified backend role
  const handleRoleRedirect = (returnedRole: string) => {
    if (returnedRole === 'super_admin') {
      navigate(sanitizeRedirectUrl(rawRedirect, '/super-admin/dashboard'), { replace: true });
    } else if (returnedRole === 'admin') {
      navigate(sanitizeRedirectUrl(rawRedirect, '/admin/dashboard'), { replace: true });
    } else {
      navigate(sanitizeRedirectUrl(rawRedirect, '/customer/dashboard'), { replace: true });
    }
  };

  // 1. Customer OTP Submission
  const handleCustomerPhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validation = validatePhoneNumber(phoneNumber);
    if (!validation.isValid) {
      setError(validation.error || 'Please enter a valid 10-digit mobile number.');
      return;
    }

    const normalizedPhone = validation.normalizedValue!;
    setIsLoading(true);

    try {
      await authService.sendOtp({
        countryCode: ENV.COUNTRY_CODE,
        phoneNumber: normalizedPhone,
        role: 'customer',
      });

      setPendingAuth(ENV.COUNTRY_CODE, normalizedPhone, 'customer');
      navigate('/auth/verify-otp?role=customer');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.userMessage);
      } else {
        setError('Unable to send OTP right now. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Operations Admin Password Login
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!adminEmail.includes('@')) {
      setError('Please enter a valid admin email address.');
      return;
    }
    if (!adminPassword || adminPassword.length < 4) {
      setError('Please enter your admin password.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.loginWithCredentials({
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      });

      if (response.user && response.token) {
        loginUser(response.user, response.token);
        handleRoleRedirect(response.user.role);
      } else {
        setError('Login failed: Invalid server response.');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.userMessage);
      } else {
        setError('Authentication failed. Please verify your credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Super Admin Executive Login
  const handleSuperAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!superAdminEmail.includes('@')) {
      setError('Please enter a valid super admin email address.');
      return;
    }
    if (!superAdminPassword || superAdminPassword.length < 4) {
      setError('Please enter your super admin password.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await superAdminAuthService.login(
        superAdminEmail,
        superAdminPassword,
        superAdmin2FA
      );

      if (response.user && response.token) {
        loginUser(response.user, response.token);
        handleRoleRedirect(response.user.role);
      } else {
        setError('Super Admin authentication failed.');
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pg-login-page">
      <div className="pg-login-container">
        {/* Back Link */}
        <button
          type="button"
          className="pg-login__back-btn"
          onClick={() => navigate('/')}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          <span>Back to Home</span>
        </button>

        {/* Auth Card */}
        <div className="pg-login-card">
          {/* Logo Badge */}
          <div className="pg-login-card__logo-badge" aria-hidden="true">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>

          <h1 className="pg-login-card__title">
            {activeRole === 'super_admin'
              ? 'Executive Portal'
              : activeRole === 'admin'
                ? 'Operations Center'
                : 'Eway EV Driver Sign In'}
          </h1>
          <p className="pg-login-card__subtitle">
            {activeRole === 'super_admin'
              ? 'Full authority audit, settlement, and multi-hub oversight.'
              : activeRole === 'admin'
                ? 'Regional zone telemetry, charging points, and field work orders.'
                : 'Instant fast charger access, reservations, and smart wallet.'}
          </p>

          {/* 3-Role Switcher Tabs */}
          <div className="pg-login__role-tabs pg-login__role-tabs--three" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeRole === 'customer'}
              className={`pg-login__role-tab ${activeRole === 'customer' ? 'pg-login__role-tab--active' : ''}`}
              onClick={() => {
                setActiveRole('customer');
                setError('');
              }}
            >
              Customer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeRole === 'admin'}
              className={`pg-login__role-tab ${activeRole === 'admin' ? 'pg-login__role-tab--active' : ''}`}
              onClick={() => {
                setActiveRole('admin');
                setError('');
              }}
            >
              Operations Admin
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeRole === 'super_admin'}
              className={`pg-login__role-tab ${activeRole === 'super_admin' ? 'pg-login__role-tab--active' : ''}`}
              onClick={() => {
                setActiveRole('super_admin');
                setError('');
              }}
            >
              Super Admin
            </button>
          </div>

          {/* Error alert */}
          {error && (
            <div className="pg-login__error-alert" role="alert">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: Customer Mobile OTP Form */}
          {activeRole === 'customer' && (
            <form onSubmit={handleCustomerPhoneSubmit} noValidate>
              <div className="pg-login__field-group">
                <label htmlFor="pg-phone-input" className="pg-login__label">
                  Mobile Number
                </label>
                <div className="pg-login__phone-wrapper">
                  <span className="pg-login__phone-prefix">+91</span>
                  <input
                    id="pg-phone-input"
                    type="tel"
                    inputMode="numeric"
                    placeholder="80744 07557"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      if (error) setError('');
                    }}
                    disabled={isLoading}
                    className="pg-login__input"
                    autoFocus
                  />
                </div>
              </div>

              <button
                type="submit"
                className="pg-login__submit-btn"
                disabled={isLoading}
              >
                {isLoading ? 'Sending OTP...' : 'Send OTP to Mobile'}
              </button>

              <p className="pg-login__register-prompt">
                New to VoltGrid EV?{' '}
                <button
                  type="button"
                  className="pg-login__register-link"
                  onClick={() => navigate('/register')}
                  disabled={isLoading}
                >
                  Create a New Account
                </button>
              </p>
            </form>
          )}

          {/* TAB 2: Operations Admin Form */}
          {activeRole === 'admin' && (
            <form onSubmit={handleAdminSubmit} noValidate>
              <div className="pg-login__field-group">
                <label htmlFor="pg-admin-email" className="pg-login__label">
                  Operator Email
                </label>
                <input
                  id="pg-admin-email"
                  type="email"
                  placeholder="ravi.kumar@powergrid.in"
                  value={adminEmail}
                  onChange={(e) => {
                    setAdminEmail(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={isLoading}
                  className="pg-login__input pg-login__input--full"
                  autoFocus
                />
              </div>

              <div className="pg-login__field-group">
                <label htmlFor="pg-admin-password" className="pg-login__label">
                  Operator Password
                </label>
                <input
                  id="pg-admin-password"
                  type="password"
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => {
                    setAdminPassword(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={isLoading}
                  className="pg-login__input pg-login__input--full"
                />
              </div>

              <button
                type="submit"
                className="pg-login__submit-btn"
                disabled={isLoading}
              >
                {isLoading ? 'Authenticating Admin...' : 'Sign in to Operations Console'}
              </button>
            </form>
          )}

          {/* TAB 3: Executive Super Admin Form */}
          {activeRole === 'super_admin' && (
            <form onSubmit={handleSuperAdminSubmit} noValidate>
              <div className="pg-login__field-group">
                <label htmlFor="pg-sa-email" className="pg-login__label">
                  Super Admin Email
                </label>
                <input
                  id="pg-sa-email"
                  type="email"
                  placeholder="superadmin@ewaytoyourevs.in"
                  value={superAdminEmail}
                  onChange={(e) => {
                    setSuperAdminEmail(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={isLoading}
                  className="pg-login__input pg-login__input--full"
                  autoFocus
                />
              </div>

              <div className="pg-login__field-group">
                <label htmlFor="pg-sa-password" className="pg-login__label">
                  Security Password
                </label>
                <input
                  id="pg-sa-password"
                  type="password"
                  placeholder="••••••••"
                  value={superAdminPassword}
                  onChange={(e) => {
                    setSuperAdminPassword(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={isLoading}
                  className="pg-login__input pg-login__input--full"
                />
              </div>

              <div className="pg-login__field-group">
                <label htmlFor="pg-sa-2fa" className="pg-login__label">
                  2FA Authorization PIN (Optional)
                </label>
                <input
                  id="pg-sa-2fa"
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={superAdmin2FA}
                  onChange={(e) => setSuperAdmin2FA(e.target.value)}
                  disabled={isLoading}
                  className="pg-login__input pg-login__input--full"
                />
              </div>

              <button
                type="submit"
                className="pg-login__submit-btn pg-login__submit-btn--sa"
                disabled={isLoading}
              >
                {isLoading ? 'Authorizing Super Admin...' : 'Access Executive Portal'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
