import rateLimit from 'express-rate-limit';
import { body } from 'express-validator';

// Rate limiting configurations
export const createRateLimit = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: { message },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        message,
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }
  });
};

// Specific rate limits for different endpoints
export const loginRateLimit = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  5, // 5 attempts per 15 minutes
  'Too many login attempts. Please try again in 15 minutes.'
);

export const registerRateLimit = createRateLimit(
  60 * 60 * 1000, // 1 hour
  3, // 3 registration attempts per hour
  'Too many registration attempts. Please try again in 1 hour.'
);

export const passwordResetRateLimit = createRateLimit(
  60 * 60 * 1000, // 1 hour
  3, // 3 password reset attempts per hour
  'Too many password reset attempts. Please try again in 1 hour.'
);

export const apiRateLimit = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  100, // 100 requests per 15 minutes
  'Too many requests. Please try again later.'
);

// Strong password validation
export const validateStrongPassword = [
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters')
    .matches(/^(?=.*[a-z])/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/^(?=.*[A-Z])/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/^(?=.*\d)/)
    .withMessage('Password must contain at least one number')
    .matches(/^(?=.*[@$!%*?&])/)
    .withMessage('Password must contain at least one special character (@$!%*?&)')
    .not()
    .matches(/^(.)\1+$/)
    .withMessage('Password cannot contain repeated characters')
    .not()
    .matches(/^(123|abc|password|qwerty|admin)/i)
    .withMessage('Password cannot be a common pattern')
];

// Enhanced input sanitization
export const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    if (typeof obj === 'string') {
      return obj
        .replace(/[<>]/g, '') // Remove < and >
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+=/gi, '') // Remove event handlers
        .trim();
    }
    if (typeof obj === 'object' && obj !== null) {
      Object.keys(obj).forEach(key => {
        obj[key] = sanitize(obj[key]);
      });
    }
    return obj;
  };

  // Sanitize body, query, and params
  if (req.body) req.body = sanitize(req.body);
  if (req.query) req.query = sanitize(req.query);
  if (req.params) req.params = sanitize(req.params);

  next();
};

// Security logging middleware
export const securityLogger = (req, res, next) => {
  const startTime = Date.now();
  const clientIP = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('User-Agent');

  // Log request
  console.log(`[SECURITY] ${new Date().toISOString()} - ${req.method} ${req.path} - IP: ${clientIP} - UA: ${userAgent}`);

  // Log response
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    
    // Log security-relevant events
    if (statusCode === 401 || statusCode === 403) {
      console.log(`[SECURITY] ${new Date().toISOString()} - AUTH_FAILURE - ${req.method} ${req.path} - IP: ${clientIP} - Status: ${statusCode}`);
    }
    
    if (statusCode === 429) {
      console.log(`[SECURITY] ${new Date().toISOString()} - RATE_LIMIT - ${req.method} ${req.path} - IP: ${clientIP}`);
    }

    if (statusCode >= 400 && statusCode < 500) {
      console.log(`[SECURITY] ${new Date().toISOString()} - CLIENT_ERROR - ${req.method} ${req.path} - IP: ${clientIP} - Status: ${statusCode}`);
    }

    if (statusCode >= 500) {
      console.log(`[SECURITY] ${new Date().toISOString()} - SERVER_ERROR - ${req.method} ${req.path} - IP: ${clientIP} - Status: ${statusCode}`);
    }
  });

  next();
};

// JWT token validation middleware
export const validateJWT = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  // Basic JWT structure validation
  const parts = token.split('.');
  if (parts.length !== 3) {
    return res.status(401).json({ message: 'Invalid token format' });
  }

  next();
};

// Role-based access control middleware
export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};

// Prevent user enumeration
export const preventUserEnumeration = (req, res, next) => {
  // Store original error messages
  const originalJson = res.json;
  
  res.json = function(data) {
    // Generic error messages to prevent user enumeration
    if (data.message && typeof data.message === 'string') {
      if (data.message.includes('not found') || data.message.includes('does not exist')) {
        data.message = 'Invalid credentials';
      }
      if (data.message.includes('already registered') || data.message.includes('already exists')) {
        data.message = 'Registration failed';
      }
    }
    
    return originalJson.call(this, data);
  };
  
  next();
};

// CSRF protection middleware
export const csrfProtection = (req, res, next) => {
  // Skip CSRF for API endpoints that use JWT
  if (req.path.startsWith('/api/') && req.headers.authorization) {
    return next();
  }

  // For other endpoints, implement CSRF protection
  const csrfToken = req.headers['x-csrf-token'];
  if (!csrfToken) {
    return res.status(403).json({ message: 'CSRF token required' });
  }

  // Validate CSRF token (implement your CSRF validation logic here)
  // For now, we'll just check if it exists
  next();
};

// Content Security Policy middleware
export const cspMiddleware = (req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline'; " +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: https:; " +
    "font-src 'self'; " +
    "connect-src 'self'; " +
    "frame-ancestors 'none'; " +
    "base-uri 'self'; " +
    "form-action 'self'"
  );
  
  next();
};

// Security headers middleware
export const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  next();
}; 