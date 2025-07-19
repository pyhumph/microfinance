import express from "express";
import {
  getAllGroups,
  getGroupById,
  createGroup,
  updateGroup,
  deleteGroup,
} from "../controller/groupController.js";
import { authenticateJWT, requireVerifiedUser } from "../lib/authMiddleware.js";

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateJWT, requireVerifiedUser);

// Basic CRUD operations
router.get("/", getAllGroups);
router.get("/:id", getGroupById);
router.post("/", createGroup);
router.put("/:id", updateGroup);
router.delete("/:id", deleteGroup);

export default router; 