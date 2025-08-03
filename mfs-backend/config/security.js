// Security Configuration
export const SECURITY_CONFIG = {
  // Password Security
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
    BCRYPT_ROUNDS: 12,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL_CHARS: true,
    PREVENT_COMMON_PATTERNS: true,
    PREVENT_REPEATED_CHARS: true,
    HISTORY_SIZE: 5, // Remember last 5 passwords
  },

  // JWT Configuration
  JWT: {
    ACCESS_TOKEN_EXPIRY: '1h',
    REFRESH_TOKEN_EXPIRY: '7d',
    ALGORITHM: 'HS256',
    ISSUER: 'reycan-microfinance',
    ACCESS_AUDIENCE: 'api-users',
    REFRESH_AUDIENCE: 'refresh-users',
    MIN_SECRET_LENGTH: 32, // 256 bits minimum
  },

  // Rate Limiting
  RATE_LIMITS: {
    LOGIN: {
      WINDOW_MS: 15 * 60 * 1000, // 15 minutes
      MAX_ATTEMPTS: 5,
    },
    REGISTER: {
      WINDOW_MS: 60 * 60 * 1000, // 1 hour
      MAX_ATTEMPTS: 3,
    },
    PASSWORD_RESET: {
      WINDOW_MS: 60 * 60 * 1000, // 1 hour
      MAX_ATTEMPTS: 3,
    },
    API: {
      WINDOW_MS: 15 * 60 * 1000, // 15 minutes
      MAX_REQUESTS: 100,
    },
  },

  // Account Security
  ACCOUNT: {
    MAX_LOGIN_ATTEMPTS: 5,
    LOCK_DURATION: 60 * 60 * 1000, // 1 hour
    SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
    REQUIRE_EMAIL_VERIFICATION: true,
    REQUIRE_PASSWORD_RESET_ON_FIRST_LOGIN: false,
  },

  // Session Management
  SESSION: {
    COOKIE_SECURE: process.env.NODE_ENV === 'production',
    COOKIE_HTTP_ONLY: true,
    COOKIE_SAME_SITE: 'strict',
    COOKIE_MAX_AGE: 7 * 24 * 60 * 60 * 1000, // 7 days
  },

  // CORS Configuration
  CORS: {
    ALLOWED_ORIGINS: [
      'http://localhost:5173',
      'http://161.97.122.124',
      'http://161.97.122.124:5173',
      'http://161.97.122.124:80',
      'http://161.97.122.124:443',
      'http://161.97.122.124:8080',
    ],
    ALLOWED_METHODS: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    ALLOWED_HEADERS: ['Content-Type', 'Authorization', 'X-Requested-With'],
    CREDENTIALS: true,
    MAX_AGE: 86400, // 24 hours
  },

  // Content Security Policy
  CSP: {
    DIRECTIVES: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'"],
      connectSrc: ["'self'"],
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
    },
  },

  // Security Headers
  HEADERS: {
    X_CONTENT_TYPE_OPTIONS: 'nosniff',
    X_FRAME_OPTIONS: 'DENY',
    X_XSS_PROTECTION: '1; mode=block',
    REFERRER_POLICY: 'strict-origin-when-cross-origin',
    PERMISSIONS_POLICY: 'geolocation=(), microphone=(), camera=()',
  },

  // Logging
  LOGGING: {
    LOG_SECURITY_EVENTS: true,
    LOG_FAILED_LOGINS: true,
    LOG_SUCCESSFUL_LOGINS: true,
    LOG_PASSWORD_CHANGES: true,
    LOG_ROLE_CHANGES: true,
    LOG_SUSPICIOUS_ACTIVITY: true,
    MASK_SENSITIVE_DATA: true,
  },

  // Two-Factor Authentication
  TWO_FACTOR: {
    ENABLED: false, // Can be enabled per user
    ISSUER: 'Reycan Microfinance',
    ALGORITHM: 'sha1',
    DIGITS: 6,
    PERIOD: 30, // seconds
    WINDOW: 1, // Allow 1 period before/after
  },

  // Email Security
  EMAIL: {
    VERIFICATION_EXPIRY: 24 * 60 * 60 * 1000, // 24 hours
    PASSWORD_RESET_EXPIRY: 60 * 60 * 1000, // 1 hour
    VERIFICATION_CODE_EXPIRY: 5 * 60 * 1000, // 5 minutes
    RESEND_COOLDOWN: 2 * 60 * 1000, // 2 minutes
  },

  // Database Security
  DATABASE: {
    CONNECTION_LIMIT: 10,
    ACQUIRE_TIMEOUT: 60000,
    TIMEOUT: 60000,
    REJECT_UNAUTHORIZED: true,
  },

  // API Security
  API: {
    REQUEST_SIZE_LIMIT: '10mb',
    PARAMETER_LIMIT: 1000,
    VALIDATE_JSON: true,
    REQUIRE_AUTHENTICATION: true,
    REQUIRE_VERIFICATION: true,
  },
};

// Security validation functions
export const validatePassword = (password) => {
  const errors = [];

  if (password.length < SECURITY_CONFIG.PASSWORD.MIN_LENGTH) {
    errors.push(`Password must be at least ${SECURITY_CONFIG.PASSWORD.MIN_LENGTH} characters long`);
  }

  if (password.length > SECURITY_CONFIG.PASSWORD.MAX_LENGTH) {
    errors.push(`Password must be no more than ${SECURITY_CONFIG.PASSWORD.MAX_LENGTH} characters long`);
  }

  if (SECURITY_CONFIG.PASSWORD.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (SECURITY_CONFIG.PASSWORD.REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (SECURITY_CONFIG.PASSWORD.REQUIRE_NUMBERS && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (SECURITY_CONFIG.PASSWORD.REQUIRE_SPECIAL_CHARS && !/[@$!%*?&]/.test(password)) {
    errors.push('Password must contain at least one special character (@$!%*?&)');
  }

  if (SECURITY_CONFIG.PASSWORD.PREVENT_REPEATED_CHARS && /^(.)\1+$/.test(password)) {
    errors.push('Password cannot contain repeated characters');
  }

  if (SECURITY_CONFIG.PASSWORD.PREVENT_COMMON_PATTERNS && /^(123|abc|password|qwerty|admin)/i.test(password)) {
    errors.push('Password cannot be a common pattern');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Security utility functions
export const generateSecureToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

export const hashPassword = async (password) => {
  return await bcrypt.hash(password, SECURITY_CONFIG.PASSWORD.BCRYPT_ROUNDS);
};

export const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

export const maskSensitiveData = (data, fields = ['password', 'token', 'secret']) => {
  const masked = { ...data };
  fields.forEach(field => {
    if (masked[field]) {
      masked[field] = '***MASKED***';
    }
  });
  return masked;
};

// Export default configuration
export default SECURITY_CONFIG; 