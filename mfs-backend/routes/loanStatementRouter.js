import express from "express";
import {
  getLoanStatements,
  getLoanStatementDetail,
} from "../controller/loanStatementController.js";

const router = express.Router();

// Get all loan statements
router.get("/", getLoanStatements);
// Get loan statement detail by loan number
router.get("/:loanNumber", getLoanStatementDetail);

export default router; 