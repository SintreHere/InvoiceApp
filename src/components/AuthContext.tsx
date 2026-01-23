import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

interface User {
  id: string;
  email: string;
  name: string;
  companyName?: string;
  plan: 'free' | 'pro' | 'enterprise';
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string, companyName: string) => Promise<void>;
  logout: () => void;
  joinEarlyAccess: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check for saved credentials in localStorage
    const savedToken = localStorage.getItem('invoicebot_token');
    const savedUser = localStorage.getItem('invoicebot_user');
    
    if (savedToken && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setToken(savedToken);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (e) {
        localStorage.removeItem('invoicebot_token');
        localStorage.removeItem('invoicebot_user');
      }
    }
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.login(email, password);
      
      // Handle both response.token and response.data.token
      const token = response.token || response.data?.token;
      const userData = response.user || response.data?.user;
      
      if (token) {
        const user: User = {
          id: userData?.id || response.data?.userId,
          email: userData?.email || email,
          name: userData?.name || response.data?.name || email.split('@')[0],
          companyName: userData?.companyName || response.data?.companyName,
          plan: userData?.plan || response.data?.plan || 'free'
        };

        setToken(token);
        setUser(user);
        setIsAuthenticated(true);
        
        localStorage.setItem('invoicebot_token', token);
        localStorage.setItem('invoicebot_user', JSON.stringify(user));
      } else {
        throw new Error('No token received from server');
      }
    } catch (err: any) {
      const errorMsg = err.message || 'Login failed. Please try again.';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string, companyName: string = '') => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.register(email, password, name, companyName);
      
      // After successful registration, show success message
      if (response.userId || response.user?.id) {
        setError(null);
        // User can now login
      } else {
        throw new Error('Registration response invalid');
      }
    } catch (err: any) {
      const errorMsg = err.message || 'Registration failed. Please try again.';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    setError(null);
    localStorage.removeItem('invoicebot_token');
    localStorage.removeItem('invoicebot_user');
  };

  const joinEarlyAccess = async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      // This endpoint would need to be implemented in the backend
      // For now, we'll just show a success message
      setError(null);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to join early access';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      token,
      loading,
      error,
      login,
      signup,
      logout,
      joinEarlyAccess
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}