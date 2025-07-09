import express from 'express';
import {
  createLoan,
  getLoans,
  getLoanById,
  getRepaymentSchedule,
  updateLoanStatus,
  deleteLoan
} from '../controller/loanController.js';

const router = express.Router();

// Create a new loan
router.post('/', createLoan);

// Get all loans
router.get('/', getLoans);

// Get loan by ID
router.get('/:loan_id', getLoanById);

// Get repayment schedule for a loan
router.get('/:loan_id/repayment-schedule', getRepaymentSchedule);

// Update loan status
router.patch('/:loan_id/status', updateLoanStatus);

// Delete a loan
router.delete('/:loan_id', deleteLoan);

export default router; 