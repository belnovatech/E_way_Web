import React, { useEffect } from 'react';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { AppRoutes } from './routes';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import './App.css';

const AppContent: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // Configure Android native status bar & hardware back button
  useEffect(() => {
    try {
      StatusBar.setStyle({ style: Style.Dark });
      StatusBar.setBackgroundColor({ color: '#030B17' });
    } catch {
      // Not on native device or plugin unavailable
    }

    const backListener = CapApp.addListener('backButton', ({ canGoBack }) => {
      const p = location.pathname;
      if (
        p === '/customer/dashboard' ||
        p === '/dashboard' ||
        p === '/' ||
        p === '/home' ||
        p === '/login' ||
        p === '/auth/customer-login'
      ) {
        CapApp.exitApp();
      } else if (canGoBack) {
        navigate(-1);
      } else {
        navigate(isAuthenticated ? '/customer/dashboard' : '/login');
      }
    });

    return () => {
      backListener.then((sub) => sub.remove()).catch(() => {});
    };
  }, [location.pathname, navigate, isAuthenticated]);

  return (
    <div className="mobile-app-root">
      <AppRoutes />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
