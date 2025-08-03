import express from "express";
import { 
  register, 
  login, 
  verifyEmail, 
  signup, 
  verifyEmailCode, 
  resendCode,
  requestPasswordReset,
  verifyPasswordResetCode,
  resetPassword,
  logout,
  refreshAccessToken,
  checkAuth
} from "../controller/authController.js";
import {
  validateLogin,
  validateSignup,
  validatePasswordReset,
  validateResetCode,
  validateNewPassword,
  handleValidationErrors,
  sanitizeInput,
  preventUserEnumeration
} from "../middleware/validation.js";
import {
  loginRateLimit,
  registerRateLimit,
  passwordResetRateLimit
} from "../middleware/security.js";

const router = express.Router();

// Apply sanitization and user enumeration prevention to all routes
router.use(sanitizeInput);
router.use(preventUserEnumeration);

// Registration endpoints with rate limiting
router.post("/register", registerRateLimit, validateSignup, handleValidationErrors, register);
router.post("/signup", registerRateLimit, validateSignup, handleValidationErrors, signup);

// Login endpoint with rate limiting
router.post("/login", loginRateLimit, validateLogin, handleValidationErrors, login);

// Email verification endpoints
router.post("/verify-email", validateSignup, handleValidationErrors, verifyEmailCode);
router.post("/resend-code", validatePasswordReset, handleValidationErrors, resendCode);
router.get("/verify", verifyEmail);

// Password reset endpoints with rate limiting
router.post("/forgot-password", passwordResetRateLimit, validatePasswordReset, handleValidationErrors, requestPasswordReset);
router.post("/verify-reset-code", passwordResetRateLimit, validateResetCode, handleValidationErrors, verifyPasswordResetCode);
router.post("/reset-password", passwordResetRateLimit, validateNewPassword, handleValidationErrors, resetPassword);

// Session management endpoints
router.post("/logout", logout);
router.post("/refresh-token", refreshAccessToken);
router.get("/check", checkAuth);

export default router; 