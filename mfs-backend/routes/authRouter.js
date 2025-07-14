import express from "express";
import { register, login, verifyEmail, signup, verifyEmailCode, resendCode } from "../controller/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/verify", verifyEmail);
router.post("/signup", signup);
router.post("/verify-email", verifyEmailCode);
router.post("/resend-code", resendCode);

export default router; 