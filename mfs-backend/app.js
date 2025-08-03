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
import reportsRouter from "./routes/reportsRouter.js";
import authRouter from "./routes/authRouter.js";
import errorRouter from "./routes/errorRouter.js";
import { authenticateJWT, requireVerifiedUser } from "./lib/authMiddleware.js";
import db from "./models/index.js";

const app = express();

// Basic security middleware
app.use(helmet());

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
    credentials: true,
  }),
);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Simple request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Database connection health check middleware
app.use(async (req, res, next) => {
  try {
    // Test database connection
    await db.sequelize.authenticate();
    next();
  } catch (error) {
    console.error('Database connection error:', error);
    res.status(503).json({ 
      message: 'Database connection error. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Routes
app.use("/api/auth", authRouter);
app.use("/api/errors", errorRouter); // Error logging (no auth required)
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
app.use("/api/reports", authenticateJWT, requireVerifiedUser, reportsRouter);

// Health check endpoint with database status
app.get('/health', async (req, res) => {
  try {
    await db.sequelize.authenticate();
    res.status(200).json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: 'connected'
    });
  } catch (error) {
    res.status(503).json({ 
      status: 'ERROR', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: 'disconnected',
      error: error.message
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error occurred:", err);
  res.status(500).json({ message: "Internal server error" });
});

// Graceful shutdown handling
process.on('SIGINT', async () => {
  console.log('\n🛑 Graceful shutdown initiated...');
  try {
    await db.sequelize.close();
    console.log('✅ Database connections closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM received, shutting down gracefully...');
  try {
    await db.sequelize.close();
    console.log('✅ Database connections closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});
