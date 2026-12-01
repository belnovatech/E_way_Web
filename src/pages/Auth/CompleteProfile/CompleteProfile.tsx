import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerService } from '../../../services/customerService';
import { useAuth } from '../../../context/AuthContext';
import { validateEmail, validateFullName } from '../../../utils/validation';
import { ApiError } from '../../../services/apiClient';
import './CompleteProfile.css';

const ANDHRA_PRADESH_CITIES = [
  'Vijayawada',
  'Visakhapatnam',
  'Tirupati',
  'Guntur',
  'Nellore',
  'Kurnool',
  'Kakinada',
  'Rajahmundry',
  'Amaravati',
  'Hyderabad',
];

export const CompleteProfile: React.FC = () => {
  const navigate = useNavigate();
  const { user, token, loginUser } = useAuth();

  const [fullName, setFullName] = useState<string>(user?.name && user.name !== 'EV Driver' ? user.name : '');
  const [email, setEmail] = useState<string>(user?.email || '');
  const [city, setCity] = useState<string>('Vijayawada');
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleStartCharging = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const nameCheck = validateFullName(fullName);
    if (!nameCheck.isValid) {
      setError(nameCheck.error || 'Please enter your full name.');
      return;
    }

    const emailCheck = validateEmail(email);
    if (!emailCheck.isValid) {
      setError(emailCheck.error || 'Please enter a valid email address for receipts and updates.');
      return;
    }

    setIsLoading(true);
    try {
      await customerService.updateProfile({
        name: nameCheck.normalizedValue!,
        email: emailCheck.normalizedValue!,
        city,
        state: city === 'Hyderabad' ? 'Telangana' : 'Andhra Pradesh',
      });

      const savedProfile = await customerService.getProfile();
      if (user && token) {
        loginUser(
          {
            ...user,
            name: savedProfile.name || nameCheck.normalizedValue!,
            email: savedProfile.email || emailCheck.normalizedValue!,
          },
          token
        );
      }

      navigate('/customer/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.userMessage);
      } else {
        setError('Unable to save profile. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pg-cprof-page">
      <div className="pg-cprof-container">
        {/* Top Check Icon */}
        <div className="pg-cprof-header">
          <div className="pg-cprof-logo-wrap" style={{ width: '64px', height: '64px', borderRadius: '50%', overflow: 'hidden', margin: '0 auto 16px auto', boxShadow: '0 0 20px rgba(67, 213, 0, 0.4)', backgroundColor: '#0B1B2A' }}>
            <img
              src="/eway-logo.png"
              alt="Eway to Your EVs Official Logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <h1 className="pg-cprof-title">Complete Profile</h1>
          <p className="pg-cprof-subtitle">Almost there! Set up your profile.</p>
        </div>

        {/* Card Form */}
        <div className="pg-cprof-card">
          <form onSubmit={handleStartCharging} noValidate>
            {error && (
              <div className="pg-cprof-error" role="alert">
                <span>{error}</span>
              </div>
            )}

            <div className="pg-cprof-field">
              <label htmlFor="pg-fullname-input" className="pg-cprof-label">
                Full Name *
              </label>
              <input
                id="pg-fullname-input"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (error) setError('');
                }}
                disabled={isLoading}
                className="pg-cprof-input"
                required
              />
            </div>

            <div className="pg-cprof-field">
              <label htmlFor="pg-email-input" className="pg-cprof-label">
                Email Address * (for receipts & alerts)
              </label>
              <input
                id="pg-email-input"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                disabled={isLoading}
                className="pg-cprof-input"
                required
              />
            </div>

            {/* Custom City Selector matching Screenshot 2 & 3 */}
            <div className="pg-cprof-field">
              <label className="pg-cprof-label">City</label>
              <div className="pg-cprof-select-wrapper">
                <button
                  type="button"
                  className={`pg-cprof-select-btn ${isDropdownOpen ? 'pg-cprof-select-btn--open' : ''}`}
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  aria-haspopup="listbox"
                  aria-expanded={isDropdownOpen}
                >
                  <span>{city}</span>
                  <svg
                    className={`pg-cprof-chevron ${isDropdownOpen ? 'pg-cprof-chevron--open' : ''}`}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {isDropdownOpen && (
                  <div className="pg-cprof-dropdown" role="listbox">
                    {ANDHRA_PRADESH_CITIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`pg-cprof-dropdown-item ${city === c ? 'pg-cprof-dropdown-item--selected' : ''}`}
                        onClick={() => {
                          setCity(c);
                          setIsDropdownOpen(false);
                        }}
                        role="option"
                        aria-selected={city === c}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="pg-cprof-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : 'Start Charging'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
