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
  sanitizeInput
} from "../middleware/validation.js";

const router = express.Router();



// Apply sanitization to all routes
router.use(sanitizeInput);

router.post("/register", validateSignup, handleValidationErrors, register);
router.post("/login", validateLogin, handleValidationErrors, login);
router.post("/signup", validateSignup, handleValidationErrors, signup);
router.post("/verify-email", verifyEmailCode);
router.post("/resend-code", validatePasswordReset, handleValidationErrors, resendCode);
router.get("/verify", verifyEmail);

// Password reset endpoints
router.post("/forgot-password", validatePasswordReset, handleValidationErrors, requestPasswordReset);
router.post("/verify-reset-code", validateResetCode, handleValidationErrors, verifyPasswordResetCode);
router.post("/reset-password", validateNewPassword, handleValidationErrors, resetPassword);

// Session management
router.post("/logout", logout);
router.post("/refresh-token", refreshAccessToken);
router.get("/check", checkAuth);

export default router; 