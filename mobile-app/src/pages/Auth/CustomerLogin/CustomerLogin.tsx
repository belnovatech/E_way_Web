import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { authService } from '../../../services/authService';
import { validatePhoneNumber } from '../../../utils/validation';
import { ENV } from '../../../config/environment';
import { ApiError } from '../../../services/apiClient';
import './CustomerLogin.css';

export const CustomerLogin: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const targetRole = searchParams.get('role') === 'admin' ? 'admin' : 'customer';
  const { isAuthenticated, setPendingAuth } = useAuth();

  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // If already authenticated, redirect straight to customer dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/customer/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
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
        role: targetRole,
      });

      setPendingAuth(ENV.COUNTRY_CODE, normalizedPhone, targetRole);
      navigate('/auth/verify-otp');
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

  return (
    <div className="pg-clogin-page">
      <div className="pg-clogin-container">
        {/* Centered Auth Box */}
        <div className="pg-clogin-header">
          <div
            className="pg-clogin-logo-wrap"
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              overflow: 'hidden',
              margin: '0 auto 16px auto',
              boxShadow: '0 0 24px rgba(57, 230, 0, 0.45)',
              backgroundColor: '#0B1B2A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src="/eway-logo.png"
              alt="Eway to Your EVs Official Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>

          <h1 className="pg-clogin-title">Eway to Your EVs</h1>
          <p className="pg-clogin-subtitle">Enter your mobile number to sign in</p>
        </div>

        {/* Card */}
        <div className="pg-clogin-card">
          <form onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="pg-clogin-error" role="alert">
                <span>{error}</span>
              </div>
            )}

            <div className="pg-clogin-field">
              <label htmlFor="pg-clogin-phone" className="pg-clogin-label">
                MOBILE NUMBER
              </label>
              <div className="pg-clogin-input-wrapper">
                <div className="pg-clogin-prefix">+91</div>
                <input
                  id="pg-clogin-phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="Enter 10-digit number"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    if (error) setError('');
                  }}
                  disabled={isLoading}
                  className="pg-clogin-input"
                  autoFocus
                />
              </div>
            </div>

            {ENV.IS_DEMO_MODE && (
              <div className="pg-clogin-quick-demo">
                <button
                  type="button"
                  className="pg-clogin-demo-chip"
                  onClick={() => {
                    setPhoneNumber('8074407557');
                    setError('');
                  }}
                >
                  ⚡ Quick Demo: 80744 07557
                </button>
              </div>
            )}

            <button
              type="submit"
              className="pg-clogin-btn"
              disabled={isLoading || !phoneNumber.trim()}
            >
              {isLoading ? 'Sending OTP...' : 'Send OTP'}
            </button>

            <p className="pg-clogin-terms">
              By continuing you agree to our Terms of Service & Privacy Policy
            </p>
          </form>
        </div>

        {ENV.IS_DEMO_MODE && (
          <p className="pg-clogin-demo-hint">
            Demo OTP is <strong>{ENV.DEMO_OTP}</strong>
          </p>
        )}
      </div>
    </div>
  );
};
