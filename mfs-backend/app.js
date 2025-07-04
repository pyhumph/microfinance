import express from "express";
import cors from "cors";
import groupsRouter from "./routes/groups.js";
import membersRouter from "./routes/member.js"
import formRouter from './routes/form.js';
import loanRouter from './routes/loanApplication.js';
import loanStatementRouter from "./routes/loanStatement.js";
import paymentRouter from './routes/payment.js';


const app = express();

// Middleware fixes
app.use(
  cors({
    origin: "http://localhost:5173", // Match your Vite frontend URL
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Add this line

// Routes
app.use("/api/groups", groupsRouter);
app.use('/api/members', membersRouter);
app.use('/api/forms', formRouter);
app.use('/api/loans', loanRouter);
app.use('/api/loan-statements', loanStatementRouter);
app.use('/api/payments', paymentRouter);


setInterval(() => {
  checkExpiredForms();
}, 24 * 60 * 60 * 1000);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
