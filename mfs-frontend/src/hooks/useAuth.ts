import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../components/lib/utils';
import { useToast } from '../components/ui/Toast';
import { 
  getToken, 
  setToken, 
  getRefreshToken, 
  setRefreshToken, 
  getUser, 
  setUser, 
  getUserRole, 
  setUserRole, 
  getUserName, 
  setUserName, 
  setIsAuthenticated, 
  getIsAuthenticated, 
  clearAuthData 
} from '../utils/cookieUtils';
import { 
  SECURITY_CONFIG, 
  RateLimiter, 
  SessionManager, 
  validatePassword, 
  validateEmail,
  sanitizeInput 
} from '../config/security';

interface User {
  id: number;
  email: string;
  fullName?: string;
  role?: string;
  profilePicture?: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  const navigate = useNavigate();
  const { toast } = useToast();
  const rateLimiter = new RateLimiter();
  const sessionManager = new SessionManager(
    () => handleSessionTimeout(),
    () => handleSessionWarning()
  );

  // Initialize authentication state
  useEffect(() => {
    initializeAuth();
  }, []);

  // Set up session management
  useEffect(() => {
    if (authState.isAuthenticated) {
      sessionManager.startSession();
      
      // Reset session on user activity
      const handleUserActivity = () => {
        sessionManager.resetSession();
      };

      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
      events.forEach(event => {
        document.addEventListener(event, handleUserActivity, true);
      });

      return () => {
        events.forEach(event => {
          document.removeEventListener(event, handleUserActivity, true);
        });
        sessionManager.destroy();
      };
    }
  }, [authState.isAuthenticated]);

  const initializeAuth = useCallback(async () => {
    try {
      const token = getToken();
      const user = getUser();
      const isAuthenticated = getIsAuthenticated();

      if (token && user && isAuthenticated) {
        // Verify token with backend
        try {
          const response = await api.get('/api/auth/verify');
          setAuthState({
            user: response.data.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          // Token is invalid, clear auth data
          clearAuthData();
          setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      } else {
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      }
    } catch (error) {
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: SECURITY_CONFIG.ERROR_MESSAGES.SERVER_ERROR,
      });
    }
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      // Rate limiting check
      const emailKey = `login_${credentials.email}`;
      if (!rateLimiter.isAllowed(emailKey, SECURITY_CONFIG.RATE_LIMITS.LOGIN_ATTEMPTS, SECURITY_CONFIG.RATE_LIMITS.LOGIN_WINDOW)) {
        const remainingAttempts = rateLimiter.getRemainingAttempts(emailKey);
        throw new Error(`Too many login attempts. Please wait before trying again.`);
      }

      // Input validation and sanitization
      const sanitizedEmail = sanitizeInput(credentials.email);
      if (!validateEmail(sanitizedEmail)) {
        throw new Error('Please enter a valid email address.');
      }

      if (credentials.password.length < SECURITY_CONFIG.PASSWORD.MIN_LENGTH) {
        throw new Error(`Password must be at least ${SECURITY_CONFIG.PASSWORD.MIN_LENGTH} characters long.`);
      }

      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

      const response = await api.post('/api/auth/login', {
        email: sanitizedEmail,
        password: credentials.password,
      });

      if (response.data) {
        // Store authentication data in cookies
        setToken(response.data.accessToken);
        setRefreshToken(response.data.refreshToken);
        setUser(response.data.user);
        setUserRole(response.data.user.role || 'admin');
        setUserName(response.data.user.fullName || '');
        setIsAuthenticated(true);

        // Clear rate limiting for successful login
        rateLimiter.clear(emailKey);

        setAuthState({
          user: response.data.user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });

        navigate('/dashboard');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || SECURITY_CONFIG.ERROR_MESSAGES.INVALID_CREDENTIALS;
      
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));

      // Log failed login attempt
      console.warn('Failed login attempt:', {
        email: credentials.email,
        timestamp: new Date().toISOString(),
        error: errorMessage,
      });
    }
  }, [navigate]);

  const logout = useCallback(async () => {
    try {
      // Call logout endpoint to invalidate tokens on server
      await api.post('/api/auth/logout');
    } catch (error) {
      // Continue with logout even if server call fails
      console.warn('Logout server call failed:', error);
    } finally {
      // Clear all authentication data
      clearAuthData();
      sessionManager.destroy();
      
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });

      navigate('/signin');
    }
  }, [navigate]);

  const refreshToken = useCallback(async () => {
    try {
      const refreshTokenValue = getRefreshToken();
      if (!refreshTokenValue) {
        throw new Error('No refresh token available');
      }

      const response = await api.post('/api/auth/refresh', {
        refreshToken: refreshTokenValue,
      });

      if (response.data) {
        setToken(response.data.accessToken);
        setRefreshToken(response.data.refreshToken);
        return response.data.accessToken;
      }
    } catch (error) {
      // Refresh failed, logout user
      await logout();
      throw error;
    }
  }, [logout]);

  const handleSessionTimeout = useCallback(() => {
    setAuthState(prev => ({
      ...prev,
      error: SECURITY_CONFIG.ERROR_MESSAGES.SESSION_EXPIRED,
    }));
    logout();
  }, [logout]);

  const handleSessionWarning = useCallback(() => {
    // Show session timeout warning using toast
    toast({
      title: "Session Expiring Soon",
      description: "Your session will expire in 5 minutes. Click to extend your session.",
      variant: "destructive",
    });
    
    // For now, we'll auto-extend the session
    // In a more sophisticated implementation, you could add a button to the toast
    // or use a custom modal component
    sessionManager.resetSession();
  }, [handleSessionTimeout, toast]);

  const updateUser = useCallback((userData: Partial<User>) => {
    const updatedUser = { ...authState.user, ...userData };
    setUser(updatedUser);
    setAuthState(prev => ({
      ...prev,
      user: updatedUser,
    }));
  }, [authState.user]);

  const hasRole = useCallback((role: string) => {
    return authState.user?.role === role;
  }, [authState.user]);

  const hasPermission = useCallback((permission: string) => {
    // Implement permission-based access control
    const userRole = authState.user?.role;
    const rolePermissions: Record<string, string[]> = {
      admin: ['read', 'write', 'delete', 'admin'],
      'loan-officer': ['read', 'write'],
      user: ['read'],
    };
    
    return rolePermissions[userRole || '']?.includes(permission) || false;
  }, [authState.user]);

  return {
    // State
    user: authState.user,
    isAuthenticated: authState.isAuthenticated,
    isLoading: authState.isLoading,
    error: authState.error,

    // Actions
    login,
    logout,
    refreshToken,
    updateUser,

    // Utilities
    hasRole,
    hasPermission,
    validatePassword,
    validateEmail,
    sanitizeInput,

    // Session management
    sessionManager,
    rateLimiter,
  };
}; 