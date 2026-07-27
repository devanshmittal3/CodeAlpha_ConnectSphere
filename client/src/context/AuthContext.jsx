import React, { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import * as authService from '../services/authService.js';
import { setAccessToken, clearAccessToken } from '../utils/tokenStore.js';

export const AuthContext = createContext(null);

/**
 * Authentication Context Provider managing full user lifecycle and silent session restoration.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await authService.getCurrentUser();
      if (res?.data) {
        setUser(res.data);
        setIsAuthenticated(true);
      }
      return res?.data;
    } catch (err) {
      setUser(null);
      setIsAuthenticated(false);
      clearAccessToken();
      throw err;
    }
  }, []);

  const handleSilentRefresh = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await authService.refreshAccessToken();
      const token = res?.data?.accessToken;
      if (token) {
        setAccessToken(token);
        await fetchCurrentUser();
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (_err) {
      // Expected if user is not logged in or cookie expired
      clearAccessToken();
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [fetchCurrentUser]);

  useEffect(() => {
    handleSilentRefresh();

    const handleUnauthorized = () => {
      setUser(null);
      setIsAuthenticated(false);
      clearAccessToken();
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [handleSilentRefresh]);

  const login = useCallback(async (credentials) => {
    setError(null);
    try {
      const res = await authService.loginUser(credentials);
      const token = res?.data?.accessToken;
      const userData = res?.data?.user;
      if (token && userData) {
        setAccessToken(token);
        setUser(userData);
        setIsAuthenticated(true);
      }
      return res;
    } catch (err) {
      setError(err?.message || 'Login failed');
      throw err;
    }
  }, []);

  const register = useCallback(async (userData) => {
    setError(null);
    try {
      const res = await authService.registerUser(userData);
      const token = res?.data?.accessToken;
      const newUser = res?.data?.user;
      if (token && newUser) {
        setAccessToken(token);
        setUser(newUser);
        setIsAuthenticated(true);
      }
      return res;
    } catch (err) {
      setError(err?.message || 'Registration failed');
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logoutUser();
    } catch (_err) {
      // Proceed with local cleanup even if server request fails
    } finally {
      clearAccessToken();
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  const updateUser = useCallback((updatedFields) => {
    setUser((prev) => (prev ? { ...prev, ...updatedFields } : null));
  }, []);

  const value = useMemo(() => ({
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    updateUser,
    fetchCurrentUser,
    refreshSession: handleSilentRefresh,
    setUser,
    setIsAuthenticated,
  }), [user, isAuthenticated, isLoading, error, login, register, logout, updateUser, fetchCurrentUser, handleSilentRefresh]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
