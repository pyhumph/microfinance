import { body, validationResult } from 'express-validator';

// Sanitize and validate login input
export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email address'),
  body('password')
    .isLength({ min: 1 })
    .withMessage('Password is required'),
];

// Strong password validation for signup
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
];

// Sanitize and validate signup input with strong password
export const validateSignup = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email address'),
  ...validateStrongPassword,
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Full name can only contain letters and spaces'),
];

// Sanitize and validate password reset input
export const validatePasswordReset = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email address'),
];

export const validateResetCode = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email address'),
  body('code')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('Code must be exactly 6 digits'),
];

export const validateNewPassword = [
  ...validateStrongPassword,
  body('resetToken')
    .notEmpty()
    .withMessage('Reset token is required'),
];

// Enhanced validation result handler with user-friendly messages
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Group errors by field for better user experience
    const fieldErrors = {};
    const generalErrors = [];
    
    errors.array().forEach(error => {
      if (error.path) {
        if (!fieldErrors[error.path]) {
          fieldErrors[error.path] = [];
        }
        fieldErrors[error.path].push(error.msg);
      } else {
        generalErrors.push(error.msg);
      }
    });

    // Create user-friendly error message
    let userMessage = 'Please fix the following issues:';
    
    if (Object.keys(fieldErrors).length > 0) {
      Object.keys(fieldErrors).forEach(field => {
        const fieldName = field === 'fullName' ? 'Full Name' : 
                         field === 'email' ? 'Email' : 
                         field === 'password' ? 'Password' : 
                         field.charAt(0).toUpperCase() + field.slice(1);
        
        fieldErrors[field].forEach(error => {
          userMessage += `\n• ${fieldName}: ${error}`;
        });
      });
    }
    
    if (generalErrors.length > 0) {
      generalErrors.forEach(error => {
        userMessage += `\n• ${error}`;
      });
    }

    return res.status(400).json({
      message: userMessage,
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      })),
      fieldErrors
    });
  }
  next();
};

// Enhanced XSS protection middleware - Fixed to avoid modifying read-only properties
export const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    if (typeof obj === 'string') {
      return obj
        .replace(/[<>]/g, '') // Remove < and >
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+=/gi, '') // Remove event handlers
        .replace(/data:/gi, '') // Remove data: protocol
        .replace(/vbscript:/gi, '') // Remove vbscript: protocol
        .trim();
    }
    if (typeof obj === 'object' && obj !== null) {
      Object.keys(obj).forEach(key => {
        obj[key] = sanitize(obj[key]);
      });
    }
    return obj;
  };

  // Sanitize body only (don't modify req.query or req.params as they are read-only)
  if (req.body) {
    req.body = sanitize(req.body);
  }
  
  next();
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