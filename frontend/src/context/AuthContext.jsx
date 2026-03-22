/**
 * AuthContext
 * ===========
 * React context for managing user authentication state.
 */

import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('crowdfund_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('crowdfund_user');
      }
    }
    setLoading(false);
  }, []);

  // Login user
  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('crowdfund_user', JSON.stringify(userData));
  };

  // Logout user
  const logout = () => {
    setUser(null);
    localStorage.removeItem('crowdfund_user');
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return user !== null;
  };

  // Check if user is a startup
  const isStartup = () => {
    return user?.role === 'startup';
  };

  // Check if user is an investor
  const isInvestor = () => {
    return user?.role === 'investor';
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated,
    isStartup,
    isInvestor,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
