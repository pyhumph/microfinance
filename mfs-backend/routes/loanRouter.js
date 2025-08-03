import express from "express";
import {
  create,
  getLoans,
  getLoanById,
  getRepaymentSchedule,
  updateLoanStatus,
  deleteLoan,
  validateDraft,
  getNextLoanId,
} from "../controller/loanController.js";
import { collect, preview } from "../controller/repaymentController.js";

const router = express.Router();

// Create a new loan
router.post("/", create);
// Get all loans
router.get("/", getLoans);
// Get next loan ID
router.get("/next-id", getNextLoanId);
// Get loan by ID
router.get("/:loan_id", getLoanById);
// Get repayment schedule for a loan
router.get("/:loan_id/repayment-schedule", getRepaymentSchedule);
// Update loan status
router.patch("/:loan_id/status", updateLoanStatus);
// Delete a loan
router.delete("/:loan_id", deleteLoan);
// Validate loan draft (eligibility)
router.post("/validate", validateDraft);
// Collect repayment for a loan
router.post("/:id/repayments", collect);
// Preview repayment (dry-run)
router.post("/repayments/preview", preview);

export default router;
