import express from "express";
import {
  recordPayment,
  getPaymentRecords,
  getPaymentRecordsByLoan,
} from "../controller/paymentController.js";

const router = express.Router();

// Record a payment
router.post("/", recordPayment);
// Get all payment records
router.get("/", getPaymentRecords);
// Get payment records for a specific loan
router.get("/loan/:loanId", getPaymentRecordsByLoan);

export default router; 