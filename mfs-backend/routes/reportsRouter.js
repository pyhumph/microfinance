import express from "express";
import {
  getWeekDaysSheet,
  getTotalCollection,
  getExpectedCollection,
  getOverduePayments,
  getLoanApplications,
  getFormsReport,
  getLoansGivenOut,
  getIncome,
  getExpenses,
  getProfitLoss,
  updateUserProfile,
  getUserProfile,
  changeEmail,
  changePassword,
  updateProfilePicture
} from "../controller/reportsController.js";
import { authenticateJWT } from "../lib/authMiddleware.js";

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticateJWT);

// Income Report
router.get("/income", getIncome);

// Expenses Report
router.get("/expenses", getExpenses);

// Profit & Loss Report
router.get("/profit-loss", getProfitLoss);

// Week Days Sheet Report
router.get("/week-days-sheet", getWeekDaysSheet);

// Total Collection Report
router.get("/total-collection", getTotalCollection);

// Expected Collection Report
router.get("/expected-collection", getExpectedCollection);

// Overdue Payments Report
router.get("/overdue-payments", getOverduePayments);

// Loan Applications Report
router.get("/loan-applications", getLoanApplications);

// Forms Report
router.get("/forms", getFormsReport);

// Loans Given Out Report
router.get("/loans-given-out", getLoansGivenOut);

// User Profile Routes
router.get("/user-profile", getUserProfile);
router.put("/user-profile", updateUserProfile);
router.post("/change-email", changeEmail);
router.put("/user-email", changeEmail);
router.put("/user-password", changePassword);
router.put("/user-profile-picture", updateProfilePicture);

export default router; 