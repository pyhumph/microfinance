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
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Middleware fixes
app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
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
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
