import db from "../models/index.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { DateTime } from "luxon";

const User = db.user;

const JWT_SECRET = process.env.JWT_SECRET;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
  socketTimeout: 100000, // 10 seconds
  connectionTimeout: 100000, // 10 seconds
});

// In-memory rate limit store: { [email]: { attempts: number, lastAttempt: Date } }
const verifyAttempts = {};

// In-memory cooldown store: { [email]: Date }
const resendCooldowns = {};

// In-memory store for password reset codes: { [email]: { code: string, expires: Date } }
const passwordResetCodes = {};

export const register = async (req, res) => {
  const { email, password, fullName } = req.body;
  if (!email || !password || !fullName) {
    return res
      .status(400)
      .json({ message: "Email, password, and full name are required" });
  }
  try {
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }
    const hash = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const user = await User.create({
      email,
      password: hash,
      fullName,
      isVerified: false,
      verificationToken,
    });
    // Send verification email
    const verifyUrl = `${req.protocol}://${req.get("host")}/auth/verify?token=${verificationToken}`;

    console.log("📩 Preparing to send email...");
    await transporter.sendMail({
      from: `Reycan Microfinance <${SMTP_USER}>`,
      to: email,
      subject: "Verify your Reycan Microfinance account",
      html: `<p>Click <a href='${verifyUrl}'>here</a> to verify your email.</p>`,
    });

    console.log("✅ Email sent");
    res.status(201).json({
      message:
        "Registration successful. Please check your email to verify your account.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Registration failed" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      // For frontend: user does not exist
      return res.status(404).json({ message: "Account does not exist. Please sign up." });
    }
    // Check if account is locked
    if (user.lockUntil && new Date(user.lockUntil) > new Date()) {
      return res.status(423).json({ message: "Account locked due to too many failed login attempts. Try again later." });
    }
    if (!user.isVerified)
      return res.status(403).json({ message: "Please verify your email before logging in." });
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      // Increment login attempts
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      // Lock for 1 hour if 7 attempts
      if (user.loginAttempts >= 7) {
        user.lockUntil = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        await user.save();
        return res.status(423).json({ message: "Account locked due to too many failed login attempts. Try again in 1 hour." });
      }
      await user.save();
      return res.status(401).json({ message: "Invalid credentials" });
    }
    // Reset login attempts on success
    user.loginAttempts = 0;
    user.lockUntil = null;
    // Issue tokens
    const accessToken = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "1h",
    });
    const refreshToken = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "7d",
    });
    user.refreshToken = refreshToken;
    user.refreshTokenExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await user.save();
    // Set cookies
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false, // Allow both HTTP and HTTPS for now
      maxAge: 60 * 60 * 1000, // 1 hour
      sameSite: "lax", // Allow cross-site requests
    });
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // Allow both HTTP and HTTPS for now
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: "lax", // Allow cross-site requests
    });
    res.json({
      user: { id: user.id, email: user.email, fullName: user.fullName },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
};

export const verifyEmail = async (req, res) => {
  const { token } = req.query;
  if (!token)
    return res.status(400).json({ message: "Verification token required" });
  try {
    const user = await User.findOne({ where: { verificationToken: token } });
    if (!user)
      return res.status(400).json({ message: "Invalid or expired token" });
    user.isVerified = true;
    user.verificationToken = null;
    await user.save();
    res.json({ message: "Email verified successfully. You can now log in." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Verification failed" });
  }
};

export const signup = async (req, res) => {
  const { email, password, fullName } = req.body;
  if (!email || !password || !fullName) {
    return res
      .status(400)
      .json({ message: "Email, password, and full name are required" });
  }
  try {
    // Check if user already exists
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }
    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    // Hash the code
    const codeHash = await bcrypt.hash(code, 10);
    // Create JWT with email, fullName, and codeHash, expires in 30s
    const token = jwt.sign({ email, fullName, codeHash }, JWT_SECRET, {
      expiresIn: "30s",
    });
    // Send code to email
    await transporter.sendMail({
      from: `Reycan Microfinance <${SMTP_USER}>`,
      to: email,
      subject: "Your Reycan Microfinance Verification Code",
      html: `<p>Your verification code is: <b>${code}</b></p><p>This code will expire in 5 minutes.</p>`,
    });
    // Return JWT to frontend
    res.status(201).json({
      message: "Verification code sent to your email.",
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Signup failed" });
  }
};

export const verifyEmailCode = async (req, res) => {
  const { email, code, token, password, fullName } = req.body;
  if (!email || !code || !token || !password || !fullName) {
    return res.status(400).json({
      message: "Email, code, password, full name, and token are required",
    });
  }
  // Rate limit: max 5 attempts per email
  if (!verifyAttempts[email])
    verifyAttempts[email] = { attempts: 0, lastAttempt: null };
  if (verifyAttempts[email].attempts >= 5) {
    return res.status(429).json({
      message: "Too many verification attempts. Please try again later.",
    });
  }
  try {
    // Verify JWT
    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }
    // Only check the code for sign-up verification
    const codeMatch = await bcrypt.compare(code, payload.codeHash);
    if (!codeMatch) {
      verifyAttempts[email].attempts += 1;
      verifyAttempts[email].lastAttempt = DateTime.utc()
        .setZone("Africa/Nairobi")
        .toJSDate();
      return res.status(401).json({
        message: "Wrong code. Try again or resend verification code.",
      });
    }
    // Check if user exists
    let user = await User.findOne({ where: { email } });
    if (user) {
      if (user.isVerified) {
        return res
          .status(409)
          .json({ message: "User already verified. Please log in." });
      }
      user.isVerified = true;
      await user.save();
    } else {
      // Create user
      const hash = await bcrypt.hash(password, 10);
      user = await User.create({
        email,
        password: hash,
        fullName,
        isVerified: true,
      });
    }
    // Reset attempts on success
    verifyAttempts[email] = { attempts: 0, lastAttempt: null };
    return res
      .status(201)
      .json({ message: "Email verified successfully. You can now log in." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Verification failed" });
  }
};

export const resendCode = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }
  try {
    // Check if user is already verified
    const user = await User.findOne({ where: { email } });
    if (user && user.isVerified) {
      return res
        .status(409)
        .json({ message: "User already verified. Please log in." });
    }
    // Cooldown: 2 minutes per email
    const now = DateTime.utc().setZone("Africa/Nairobi").toMillis();
    const lastSent = resendCooldowns[email] || 0;
    const cooldown = 2 * 60 * 1000; // 2 minutes
    if (now - lastSent < cooldown) {
      const secondsLeft = Math.ceil((cooldown - (now - lastSent)) / 1000);
      return res.status(429).json({
        message: `Please wait ${secondsLeft} seconds before resending code.`,
      });
    }
    // Generate new 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const codeHash = await bcrypt.hash(code, 10);
    // In resendCode, also set expiresIn to 30s
    const token = jwt.sign({ email, codeHash }, JWT_SECRET, {
      expiresIn: "30s",
    });
    // Send code to email
    await transporter.sendMail({
      from: `Reycan Microfinance <${SMTP_USER}>`,
      to: email,
      subject: "Your Reycan Microfinance Verification Code (Resent)",
      html: `<p>Your new verification code is: <b>${code}</b></p><p>This code will expire in 5 minutes.</p>`,
    });
    // Update cooldown
    resendCooldowns[email] = now;
    res.status(201).json({
      message: "Verification code resent to your email.",
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Resend code failed" });
  }
};

export const requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: "Account does not exist. Please sign up." });
    }
    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    // Store code with 60-second expiry
    passwordResetCodes[email] = {
      code,
      expires: new Date(Date.now() + 60 * 1000), // 60 seconds
    };
    // Send code to email
    await transporter.sendMail({
      from: `Reycan Microfinance <${SMTP_USER}>`,
      to: email,
      subject: "Password Reset Code - Reycan Microfinance",
      html: `<p>Your password reset code is: <b>${code}</b></p><p>This code will expire in 60 seconds.</p>`,
    });
    res.json({ message: "Password reset code sent to your email." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send reset code" });
  }
};

export const verifyPasswordResetCode = async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ message: "Email and code are required" });
  }
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: "Account does not exist." });
    }
    const resetData = passwordResetCodes[email];
    if (!resetData) {
      return res.status(400).json({ message: "No reset code found. Please request a new one." });
    }
    if (new Date() > resetData.expires) {
      delete passwordResetCodes[email];
      return res.status(400).json({ message: "Reset code has expired. Please request a new one." });
    }
    if (resetData.code !== code) {
      return res.status(400).json({ message: "Invalid reset code. Please try again." });
    }
    // Code is valid, generate temporary token for password reset
    const resetToken = jwt.sign({ email, type: "password_reset" }, JWT_SECRET, {
      expiresIn: "5m", // 5 minutes
    });
    res.json({ 
      message: "Code verified successfully.",
      resetToken 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Verification failed" });
  }
};

export const resetPassword = async (req, res) => {
  const { resetToken, newPassword } = req.body;
  if (!resetToken || !newPassword) {
    return res.status(400).json({ message: "Reset token and new password are required" });
  }
  try {
    // Verify reset token
    let payload;
    try {
      payload = jwt.verify(resetToken, JWT_SECRET);
    } catch (err) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }
    if (payload.type !== "password_reset") {
      return res.status(400).json({ message: "Invalid token type" });
    }
    const user = await User.findOne({ where: { email: payload.email } });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // Hash new password
    const hash = await bcrypt.hash(newPassword, 10);
    user.password = hash;
    // Clear reset code
    delete passwordResetCodes[payload.email];
    await user.save();
    res.json({ message: "Password reset successfully. You can now log in with your new password." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Password reset failed" });
  }
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      // Invalidate refresh token in database
      const user = await User.findOne({ where: { refreshToken } });
      if (user) {
        user.refreshToken = null;
        user.refreshTokenExpires = null;
        await user.save();
      }
    }
    // Clear cookies
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Logout failed" });
  }
};

export const refreshAccessToken = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({ message: "Refresh token required" });
  }
  try {
    // Verify refresh token
    const payload = jwt.verify(refreshToken, JWT_SECRET);
    const user = await User.findOne({ 
      where: { 
        id: payload.id,
        refreshToken,
        refreshTokenExpires: { [db.Sequelize.Op.gt]: new Date() }
      } 
    });
    if (!user) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }
    // Issue new access token
    const accessToken = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "1h",
    });
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      maxAge: 60 * 60 * 1000, // 1 hour
      sameSite: "lax",
    });
    res.json({ message: "Access token refreshed" });
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: "Invalid refresh token" });
  }
};

export const checkAuth = async (req, res) => {
  try {
    const accessToken = req.cookies.accessToken;
    if (!accessToken) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const decoded = jwt.verify(accessToken, JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    
    res.json({ 
      authenticated: true, 
      user: { id: user.id, email: user.email, fullName: user.fullName } 
    });
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};
