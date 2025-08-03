// Security Configuration for Frontend
export const SECURITY_CONFIG = {
  // Cookie Configuration
  COOKIES: {
    SECURE: process.env.NODE_ENV === 'production',
    HTTP_ONLY: false, // Frontend can't set httpOnly, backend handles this
    SAME_SITE: 'strict' as const,
    MAX_AGE: 7 * 24 * 60 * 60 * 1000, // 7 days
    PATH: '/',
  },

  // Token Configuration
  TOKENS: {
    ACCESS_TOKEN_EXPIRY: 60 * 60 * 1000, // 1 hour
    REFRESH_TOKEN_EXPIRY: 7 * 24 * 60 * 60 * 1000, // 7 days
  },

  // Session Configuration
  SESSION: {
    TIMEOUT: 30 * 60 * 1000, // 30 minutes
    WARNING_TIME: 5 * 60 * 1000, // 5 minutes before timeout
  },

  // Password Policy
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL_CHARS: true,
    PREVENT_COMMON_PATTERNS: true,
    PREVENT_REPEATED_CHARS: true,
  },

  // Rate Limiting (Frontend side)
  RATE_LIMITS: {
    LOGIN_ATTEMPTS: 5,
    LOGIN_WINDOW: 15 * 60 * 1000, // 15 minutes
    API_CALLS: 100,
    API_WINDOW: 15 * 60 * 1000, // 15 minutes
  },

  // Error Messages (Generic for security)
  ERROR_MESSAGES: {
    INVALID_CREDENTIALS: 'Invalid credentials. Please try again.',
    ACCESS_DENIED: 'Access denied. You do not have permission to perform this action.',
    SESSION_EXPIRED: 'Your session has expired. Please log in again.',
    NETWORK_ERROR: 'Network error. Please check your connection and try again.',
    SERVER_ERROR: 'Server error. Please try again later.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    TOO_MANY_REQUESTS: 'Too many requests. Please wait a moment and try again.',
  },

  // API Configuration
  API: {
    TIMEOUT: 30000, // 30 seconds
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000, // 1 second
  },

  // Content Security Policy
  CSP: {
    DEFAULT_SRC: ["'self'"],
    SCRIPT_SRC: ["'self'", "'unsafe-inline'"],
    STYLE_SRC: ["'self'", "'unsafe-inline'"],
    IMG_SRC: ["'self'", "data:", "https:"],
    CONNECT_SRC: ["'self'", "http://161.97.122.124:8080"],
    FONT_SRC: ["'self'"],
    OBJECT_SRC: ["'none'"],
    MEDIA_SRC: ["'self'"],
    FRAME_SRC: ["'none'"],
  },

  // Feature Flags
  FEATURES: {
    EMAIL_VERIFICATION: true,
    PASSWORD_RESET: true,
    SESSION_TIMEOUT: true,
    RATE_LIMITING: true,
    AUDIT_LOGGING: true,
  },
};

// Password validation function
export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  const config = SECURITY_CONFIG.PASSWORD;

  if (password.length < config.MIN_LENGTH) {
    errors.push(`Password must be at least ${config.MIN_LENGTH} characters long`);
  }

  if (password.length > config.MAX_LENGTH) {
    errors.push(`Password must be no more than ${config.MAX_LENGTH} characters long`);
  }

  if (config.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (config.REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (config.REQUIRE_NUMBERS && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (config.REQUIRE_SPECIAL_CHARS && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  if (config.PREVENT_REPEATED_CHARS && /(.)\1{2,}/.test(password)) {
    errors.push('Password cannot contain more than 2 consecutive identical characters');
  }

  if (config.PREVENT_COMMON_PATTERNS) {
    const commonPatterns = ['password', '123456', 'qwerty', 'admin', 'user'];
    const lowerPassword = password.toLowerCase();
    if (commonPatterns.some(pattern => lowerPassword.includes(pattern))) {
      errors.push('Password contains common patterns that are not allowed');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Rate limiting utility
export class RateLimiter {
  private attempts: Map<string, { count: number; resetTime: number }> = new Map();

  isAllowed(key: string, maxAttempts: number, windowMs: number): boolean {
    const now = Date.now();
    const record = this.attempts.get(key);

    if (!record || now > record.resetTime) {
      this.attempts.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }

    if (record.count >= maxAttempts) {
      return false;
    }

    record.count++;
    return true;
  }

  getRemainingAttempts(key: string): number {
    const record = this.attempts.get(key);
    if (!record || Date.now() > record.resetTime) {
      return SECURITY_CONFIG.RATE_LIMITS.LOGIN_ATTEMPTS;
    }
    return Math.max(0, SECURITY_CONFIG.RATE_LIMITS.LOGIN_ATTEMPTS - record.count);
  }

  clear(key: string): void {
    this.attempts.delete(key);
  }
}

// Session timeout utility
export class SessionManager {
  private timeoutId: NodeJS.Timeout | null = null;
  private warningId: NodeJS.Timeout | null = null;
  private onTimeout: () => void;
  private onWarning: () => void;

  constructor(onTimeout: () => void, onWarning: () => void) {
    this.onTimeout = onTimeout;
    this.onWarning = onWarning;
  }

  startSession(): void {
    this.resetSession();
  }

  resetSession(): void {
    this.clearTimers();
    
    const warningTime = SECURITY_CONFIG.SESSION.TIMEOUT - SECURITY_CONFIG.SESSION.WARNING_TIME;
    
    this.warningId = setTimeout(() => {
      this.onWarning();
    }, warningTime);

    this.timeoutId = setTimeout(() => {
      this.onTimeout();
    }, SECURITY_CONFIG.SESSION.TIMEOUT);
  }

  clearTimers(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    if (this.warningId) {
      clearTimeout(this.warningId);
      this.warningId = null;
    }
  }

  destroy(): void {
    this.clearTimers();
  }
}

// Security headers utility
export const getSecurityHeaders = () => {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  };
};

// Input sanitization utility
export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, ''); // Remove event handlers
};

// Email validation utility
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Phone number validation utility
export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}; 