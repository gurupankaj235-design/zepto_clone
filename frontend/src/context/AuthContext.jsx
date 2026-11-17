import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authApi } from '../api/authApi';
import { isTokenExpired, clearAuthStorage } from '../utils/token';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();

  // Initialize token, ensuring stale/expired tokens are purged immediately on load
  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem('zepto_token');
    if (savedToken && isTokenExpired(savedToken)) {
      clearAuthStorage();
      return null;
    }
    return savedToken;
  });

  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem('zepto_token');
    if (savedToken && isTokenExpired(savedToken)) {
      return null;
    }
    try {
      const saved = localStorage.getItem('zepto_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [customerProfile, setCustomerProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Sync token and user in storage when valid
  useEffect(() => {
    if (token) {
      localStorage.setItem('zepto_token', token);
    } else {
      localStorage.removeItem('zepto_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('zepto_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('zepto_user');
    }
  }, [user]);

  // Centralized listener for session expiry events
  useEffect(() => {
    const handleAuthExpired = (event) => {
      const message = event?.detail?.message || 'Your session has expired. Please sign in again.';

      setToken(null);
      setUser(null);
      setCustomerProfile(null);
      clearAuthStorage();

      // Show toast notification with unique ID to avoid duplicates
      toast.error(message, {
        toastId: 'session_expired_toast',
        autoClose: 4000,
      });

      // Redirect to login if not already on an auth route
      const currentPath = window.location.pathname;
      const isAuthRoute = currentPath === '/login' || currentPath === '/register';
      if (!isAuthRoute) {
        navigate('/login', {
          state: { from: { pathname: currentPath } },
          replace: true,
        });
      }
    };

    window.addEventListener('zepto_auth_expired', handleAuthExpired);
    return () => window.removeEventListener('zepto_auth_expired', handleAuthExpired);
  }, [navigate]);

  const login = async ({ email, password }) => {
    setLoading(true);
    try {
      const data = await authApi.login({ email, password });
      setToken(data.access_token);
      setUser(data.user);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async ({ email, password }) => {
    setLoading(true);
    try {
      const data = await authApi.register({ email, password });
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setCustomerProfile(null);
    clearAuthStorage();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        customerProfile,
        setCustomerProfile,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!token,
        isAdmin: user?.role === 'admin',
        isCustomer: user?.role === 'customer',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
