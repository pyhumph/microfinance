import express from "express";
import cors from "cors";
import groupsRouter from "./routes/groups.js";
import membersRouter from "./routes/member.js"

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


// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
