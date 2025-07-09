import express from "express";
import {
  getAllMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
  searchMembers,
  addMemberToGroup,
  removeMemberFromGroup,
} from "../controller/memberController.js";

const router = express.Router();

// Search functionality
router.get("/search", searchMembers);

// Basic CRUD operations
router.get("/", getAllMembers);
router.get("/:id", getMemberById);
router.post("/", createMember);
router.put("/:id", updateMember);
router.delete("/:id", deleteMember);

// Group management
router.post("/add-to-group", addMemberToGroup);
router.delete("/:memberId/group", removeMemberFromGroup);

export default router;

