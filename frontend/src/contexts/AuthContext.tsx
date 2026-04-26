import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Role, AuthResponse } from '@/types';
import { authService } from '@/services/authService';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  hasRole: (role: Role) => boolean;
  hasAnyRole: (roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Validate token on mount and periodically
  useEffect(() => {
    const validateStoredToken = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          // Check if token is expired by decoding it
          const tokenPayload = JSON.parse(atob(storedToken.split('.')[1]));
          const expirationTime = tokenPayload.exp * 1000; // Convert to milliseconds
          const currentTime = Date.now();

          if (currentTime >= expirationTime) {
            // Token expired, clear storage
            console.log('Token expired, clearing authentication');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
          } else {
            // Token valid, set state
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
          }
        } catch (error) {
          // Invalid token format, clear storage
          console.error('Invalid token format:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        }
      }

      setIsLoading(false);
    };

    validateStoredToken();

    // Check token expiration every minute
    const intervalId = setInterval(() => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const tokenPayload = JSON.parse(atob(storedToken.split('.')[1]));
          const expirationTime = tokenPayload.exp * 1000;
          const currentTime = Date.now();

          if (currentTime >= expirationTime) {
            console.log('Token expired during session, logging out');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
            toast.error('Session expired. Please login again.');
            window.location.href = '/login';
          }
        } catch (error) {
          console.error('Error checking token expiration:', error);
        }
      }
    }, 60000); // Check every minute

    return () => clearInterval(intervalId);
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    try {
      const response: AuthResponse = await authService.login({ email, password });
      
      // Store token and user
      localStorage.setItem('token', response.accessToken);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      setToken(response.accessToken);
      setUser(response.user);
      
      toast.success('Login successful!');
      
      return response.user;
    } catch (error) {
      toast.error('Login failed. Please check your credentials.');
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage and state
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
      
      // Clear browser history to prevent back navigation
      window.history.pushState(null, '', '/login');
      
      toast.success('Logged out successfully');
      
      // Force redirect to login
      window.location.href = '/login';
    }
  };

  const hasRole = (role: Role): boolean => {
    if (!user) return false;
    
    // Check primary role
    if (user.role === role) return true;
    
    // Check additional roles
    if (user.roles && user.roles.includes(role)) return true;
    
    return false;
  };

  const hasAnyRole = (roles: Role[]): boolean => {
    if (!user) return false;
    return roles.some(role => hasRole(role));
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading,
    login,
    logout,
    hasRole,
    hasAnyRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
