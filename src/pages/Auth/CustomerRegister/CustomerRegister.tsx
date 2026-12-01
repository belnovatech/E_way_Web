import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { authService } from '../../../services/authService';
import { customerService } from '../../../services/customerService';
import {
  validateEmail,
  validateFullName,
  validateOtp,
  validatePhoneNumber,
} from '../../../utils/validation';
import { ENV } from '../../../config/environment';
import { ApiError } from '../../../services/apiClient';
import { CustomerProfile } from '../../../types/customer';
import './CustomerRegister.css';

type RegisterStep = 'details' | 'otp' | 'complete_email_retry' | 'success';

const COUNTRY_CODES = [
  { code: '+91', label: '+91 (IN)' },
  { code: '+1', label: '+1 (US)' },
  { code: '+44', label: '+44 (UK)' },
  { code: '+971', label: '+971 (AE)' },
  { code: '+65', label: '+65 (SG)' },
];

const CITIES = [
  'Vijayawada',
  'Hyderabad',
  'Visakhapatnam',
  'Tirupati',
  'Guntur',
  'Nellore',
  'Kurnool',
  'Kakinada',
  'Rajahmundry',
  'Amaravati',
];

export const CustomerRegister: React.FC = () => {
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const [step, setStep] = useState<RegisterStep>('details');
  const [fullName, setFullName] = useState<string>('');
  const [countryCode, setCountryCode] = useState<string>(ENV.COUNTRY_CODE);
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [city, setCity] = useState<string>('Vijayawada');

  const [otp, setOtp] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [infoMessage, setInfoMessage] = useState<string>('');
  const [createdProfile, setCreatedProfile] = useState<CustomerProfile | null>(null);
  const [existingAccountDetected, setExistingAccountDetected] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (countdown > 0) {
      timerRef.current = window.setInterval(() => {
        setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
      }
    };
  }, [countdown]);

  const validateDetailsForm = (): {
    valid: boolean;
    cleanName?: string;
    cleanPhone?: string;
    cleanEmail?: string;
  } => {
    const nameRes = validateFullName(fullName);
    if (!nameRes.isValid) {
      setError(nameRes.error || 'Please enter your full name.');
      return { valid: false };
    }

    let cleanPhone = phoneNumber.replace(/\D/g, '');
    if (countryCode === '+91') {
      const phoneRes = validatePhoneNumber(phoneNumber);
      if (!phoneRes.isValid) {
        setError(phoneRes.error || 'Please enter a valid 10-digit mobile number.');
        return { valid: false };
      }
      cleanPhone = phoneRes.normalizedValue!;
    } else if (cleanPhone.length < 7 || cleanPhone.length > 15) {
      setError('Please enter a valid mobile number (7 to 15 digits).');
      return { valid: false };
    }

    const emailRes = validateEmail(email);
    if (!emailRes.isValid) {
      setError(emailRes.error || 'Please enter a valid email address.');
      return { valid: false };
    }

    return {
      valid: true,
      cleanName: nameRes.normalizedValue!,
      cleanPhone,
      cleanEmail: emailRes.normalizedValue!,
    };
  };

  const handleSendRegistrationOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const check = validateDetailsForm();
    if (!check.valid) return;

    setIsLoading(true);
    try {
      await authService.sendOtp({
        countryCode,
        phoneNumber: check.cleanPhone!,
        role: 'customer',
      });
      setPhoneNumber(check.cleanPhone!);
      setCountdown(ENV.OTP_RESEND_COOLDOWN);
      setOtp('');
      setStep('otp');
      setInfoMessage(`Verification OTP sent to ${countryCode} ${check.cleanPhone}.`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.userMessage);
      } else {
        setError('Unable to send verification OTP right now. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const persistProfileAndFetch = async (
    cleanName: string,
    cleanEmail: string,
    authToken: string,
    authUser: {
      id: string;
      name?: string;
      email?: string;
      role: 'customer' | 'admin' | 'super_admin';
      phoneNumber?: string;
      createdAt?: string;
    }
  ) => {
    await customerService.updateProfile({
      name: cleanName,
      email: cleanEmail,
      city,
      state: city === 'Hyderabad' ? 'Telangana' : 'Andhra Pradesh',
    });

    const fetchedProfile = await customerService.getProfile();
    loginUser(
      {
        ...authUser,
        name: fetchedProfile.name || cleanName,
        email: fetchedProfile.email || cleanEmail,
        phoneNumber: fetchedProfile.phoneNumber || authUser.phoneNumber,
        createdAt: authUser.createdAt || new Date().toISOString(),
      },
      authToken
    );
    setCreatedProfile(fetchedProfile);
    setStep('success');
  };

  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const otpRes = validateOtp(otp);
    if (!otpRes.isValid) {
      setError(otpRes.error || 'Please enter the 6-digit OTP code.');
      return;
    }

    const check = validateDetailsForm();
    if (!check.valid) return;

    setIsLoading(true);
    try {
      const verifyRes = await authService.verifyOtp({
        countryCode,
        phoneNumber: check.cleanPhone!,
        otp: otpRes.normalizedValue!,
        role: 'customer',
      });

      if (!verifyRes.token || !verifyRes.user) {
        setError('Verification failed: Invalid server response.');
        return;
      }

      if (verifyRes.isNewUser === false && verifyRes.isProfileComplete === true) {
        // Mobile number already has a complete registered account; do not overwrite existing data silently.
        const existingProfile = await customerService.getProfile().catch(() => null);
        loginUser(
          {
            ...verifyRes.user,
            name: existingProfile?.name || verifyRes.user.name,
            email: existingProfile?.email || verifyRes.user.email,
          },
          verifyRes.token
        );
        if (existingProfile) {
          setCreatedProfile(existingProfile);
        }
        setExistingAccountDetected(true);
        setError(
          'An account is already registered with this mobile number. Please sign in with your existing profile or continue to your dashboard.'
        );
        return;
      }

      try {
        await persistProfileAndFetch(
          check.cleanName!,
          check.cleanEmail!,
          verifyRes.token,
          verifyRes.user
        );
      } catch (profileErr) {
        if (profileErr instanceof ApiError) {
          setError(profileErr.userMessage);
        } else {
          setError('Account verified, but saving profile details failed. Please update and retry.');
        }
        setStep('complete_email_retry');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.userMessage);
      } else {
        setError('OTP verification failed. Please check the code and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetryProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const check = validateDetailsForm();
    if (!check.valid) return;

    const session = authService.getStoredSession();
    if (!session.token || !session.user) {
      setStep('details');
      setError('Session expired. Please register again.');
      return;
    }

    setIsLoading(true);
    try {
      await persistProfileAndFetch(
        check.cleanName!,
        check.cleanEmail!,
        session.token,
        session.user
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.userMessage);
      } else {
        setError('Unable to save profile details. Please try another email or retry.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0 || isResending) return;
    setIsResending(true);
    setError('');
    try {
      await authService.sendOtp({
        countryCode,
        phoneNumber,
        role: 'customer',
      });
      setCountdown(ENV.OTP_RESEND_COOLDOWN);
      setOtp('');
      setInfoMessage(`A new OTP was sent to ${countryCode} ${phoneNumber}.`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.userMessage);
      } else {
        setError('Unable to resend OTP right now.');
      }
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="pg-register-page">
      <div className="pg-register-container">
        <button
          type="button"
          className="pg-register__back-btn"
          onClick={() => navigate('/login')}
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
          <span>Back to Sign In</span>
        </button>

        <div className="pg-register-card">
          <div className="pg-register-card__logo-badge" aria-hidden="true">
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

          <h1 className="pg-register-card__title">
            {step === 'success'
              ? 'Welcome to VoltGrid EV'
              : step === 'otp'
                ? 'Verify Mobile Number'
                : step === 'complete_email_retry'
                  ? 'Complete Registration'
                  : 'Create Customer Account'}
          </h1>
          <p className="pg-register-card__subtitle">
            {step === 'success'
              ? 'Your EV driver account is active and synced with our backend.'
              : step === 'otp'
                ? `Enter the 6-digit code sent to ${countryCode} ${phoneNumber}`
                : step === 'complete_email_retry'
                  ? 'Resolve the detail below to finalize your account.'
                  : 'Register with your mobile number and email for fast charging & receipts.'}
          </p>

          {error && (
            <div className="pg-register__error-alert" role="alert">
              <span>{error}</span>
            </div>
          )}

          {infoMessage && !error && (
            <div className="pg-register__info-alert" role="status">
              <span>{infoMessage}</span>
            </div>
          )}

          {/* STEP 1: DETAILS */}
          {step === 'details' && (
            <form onSubmit={handleSendRegistrationOtp} noValidate>
              <div className="pg-register__field-group">
                <label htmlFor="pg-reg-name" className="pg-register__label">
                  Full Name *
                </label>
                <input
                  id="pg-reg-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={isLoading}
                  className="pg-register__input pg-register__input--full"
                  autoFocus
                  required
                />
              </div>

              <div className="pg-register__field-group">
                <label htmlFor="pg-reg-phone" className="pg-register__label">
                  Mobile Number *
                </label>
                <div className="pg-register__phone-wrapper">
                  <select
                    aria-label="Country code"
                    className="pg-register__country-select"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    disabled={isLoading}
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    id="pg-reg-phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="98480 12345"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      if (error) setError('');
                    }}
                    disabled={isLoading}
                    className="pg-register__input"
                    required
                  />
                </div>
              </div>

              <div className="pg-register__field-group">
                <label htmlFor="pg-reg-email" className="pg-register__label">
                  Email Address * (for receipts & welcome updates)
                </label>
                <input
                  id="pg-reg-email"
                  type="email"
                  placeholder="driver@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={isLoading}
                  className="pg-register__input pg-register__input--full"
                  required
                />
              </div>

              <div className="pg-register__field-group">
                <label htmlFor="pg-reg-city" className="pg-register__label">
                  Primary City
                </label>
                <select
                  id="pg-reg-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={isLoading}
                  className="pg-register__input pg-register__input--full"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="pg-register__submit-btn"
                disabled={isLoading}
              >
                {isLoading ? 'Sending Verification OTP...' : 'Continue & Verify Mobile'}
              </button>

              <p className="pg-register__login-prompt">
                Already have an account?{' '}
                <button
                  type="button"
                  className="pg-register__login-link"
                  onClick={() => navigate('/login')}
                  disabled={isLoading}
                >
                  Sign In
                </button>
              </p>
            </form>
          )}

          {/* STEP 2: OTP VERIFICATION */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyAndRegister} noValidate>
              <div className="pg-register__field-group">
                <label htmlFor="pg-reg-otp" className="pg-register__label">
                  6-Digit Verification Code *
                </label>
                <input
                  id="pg-reg-otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="1 2 3 4 5 6"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (error) setError('');
                  }}
                  disabled={isLoading}
                  className="pg-register__input pg-register__input--full pg-register__input--otp"
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                className="pg-register__submit-btn"
                disabled={isLoading}
              >
                {isLoading ? 'Creating Account...' : 'Verify OTP & Create Account'}
              </button>

              {existingAccountDetected && (
                <button
                  type="button"
                  className="pg-register__secondary-btn"
                  onClick={() => navigate('/customer/dashboard', { replace: true })}
                >
                  Continue to Existing Dashboard
                </button>
              )}

              <div className="pg-register__otp-actions">
                <button
                  type="button"
                  className="pg-register__text-btn"
                  onClick={() => {
                    setStep('details');
                    setError('');
                    setExistingAccountDetected(false);
                  }}
                  disabled={isLoading}
                >
                  ← Edit details
                </button>

                {countdown > 0 ? (
                  <span className="pg-register__countdown">Resend OTP in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    className="pg-register__text-btn pg-register__text-btn--lime"
                    onClick={handleResendOtp}
                    disabled={isResending}
                  >
                    {isResending ? 'Sending...' : 'Resend OTP'}
                  </button>
                )}
              </div>
            </form>
          )}

          {/* STEP 2B: PROFILE SAVE RETRY (e.g. duplicate email) */}
          {step === 'complete_email_retry' && (
            <form onSubmit={handleRetryProfileSave} noValidate>
              <div className="pg-register__field-group">
                <label htmlFor="pg-retry-name" className="pg-register__label">
                  Full Name *
                </label>
                <input
                  id="pg-retry-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={isLoading}
                  className="pg-register__input pg-register__input--full"
                  required
                />
              </div>

              <div className="pg-register__field-group">
                <label htmlFor="pg-retry-email" className="pg-register__label">
                  Email Address *
                </label>
                <input
                  id="pg-retry-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="pg-register__input pg-register__input--full"
                  required
                />
              </div>

              <button
                type="submit"
                className="pg-register__submit-btn"
                disabled={isLoading}
              >
                {isLoading ? 'Saving Profile...' : 'Save & Complete Registration'}
              </button>
            </form>
          )}

          {/* STEP 3: SUCCESS */}
          {step === 'success' && createdProfile && (
            <div className="pg-register__success-box">
              <div className="pg-register__success-summary">
                <div className="pg-register__summary-row">
                  <span>Full Name</span>
                  <strong>{createdProfile.name}</strong>
                </div>
                <div className="pg-register__summary-row">
                  <span>Mobile</span>
                  <strong>{countryCode} {createdProfile.phoneNumber || phoneNumber}</strong>
                </div>
                <div className="pg-register__summary-row">
                  <span>Email</span>
                  <strong>{createdProfile.email || email}</strong>
                </div>
                <div className="pg-register__summary-row">
                  <span>Location</span>
                  <strong>{createdProfile.city}, {createdProfile.state}</strong>
                </div>
              </div>

              <div className="pg-register__email-status" role="note">
                <strong>Welcome Email Status:</strong> Account created in backend database. Automated welcome email dispatch is pending backend email service configuration (no `/v1/customer/welcome-email` or SMTP trigger exposed in the current backend API).
              </div>

              <button
                type="button"
                className="pg-register__submit-btn"
                onClick={() => navigate('/customer/dashboard', { replace: true })}
              >
                Go to Customer Dashboard
              </button>

              <button
                type="button"
                className="pg-register__secondary-btn"
                onClick={() => navigate('/login')}
              >
                Back to Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerRegister;
