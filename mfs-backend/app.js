import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import formRouter from "./routes/formRouter.js";
import memberRouter from "./routes/memberRouter.js";
import groupRouter from "./routes/groupRouter.js";
import loanRouter from "./routes/loanRouter.js";
import paymentRouter from "./routes/paymentRouter.js";
import loanStatementRouter from "./routes/loanStatementRouter.js";
import authRouter from "./routes/authRouter.js";
import { authenticateJWT, requireVerifiedUser } from "./lib/authMiddleware.js";

const app = express();

// Security middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  }),
);

// Simple request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// CORS configuration
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://161.97.122.124",
      "http://161.97.122.124:5173",
      "http://161.97.122.124:80",
      "http://161.97.122.124:443",
      "http://161.97.122.124:8080",
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  }),
);
// Body parsing middleware with debugging
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Routes
app.use("/api/auth", authRouter);
app.use("/api/forms", authenticateJWT, requireVerifiedUser, formRouter);
app.use("/api/members", authenticateJWT, requireVerifiedUser, memberRouter);
app.use("/api/groups", authenticateJWT, requireVerifiedUser, groupRouter);
app.use("/api/loans", authenticateJWT, requireVerifiedUser, loanRouter);
app.use("/api/payments", authenticateJWT, requireVerifiedUser, paymentRouter);
app.use(
  "/api/loan-statements",
  authenticateJWT,
  requireVerifiedUser,
  loanStatementRouter,
);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error occurred:", err);
  console.error("Error stack:", err.stack);
  console.error("Request method:", req.method);
  console.error("Request path:", req.path);
  console.error("Request headers:", req.headers);

  // Send CORS headers even on error
  res.header("Access-Control-Allow-Origin", req.headers.origin);
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "GET,HEAD,PUT,PATCH,POST,DELETE");
  res.header(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Requested-With",
  );

  res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
