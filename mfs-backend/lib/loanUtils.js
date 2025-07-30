import db from "../models/index.js";
import { addWeeks, format } from "date-fns";
import { DateTime } from "luxon";

/**
 * Checks if a member has an active loan
 * @param {string} memberId
 * @returns {Promise<boolean>}
 */
export async function memberHasActiveLoan(memberId) {
  const activeLoan = await db.loan.findOne({
    where: {
      member_id: memberId,
      status: "active",
    },
  });
  return !!activeLoan;
}

/**
 * Generates a weekly repayment schedule for a loan
 * @param {object} loan - Loan object
 * @param {number} weeks - Number of weeks (default 20)
 * @returns {Array<object>} Repayment schedule
 */

export function generateWeeklySchedule(loan, weeks = 20) {
  const schedule = [];
  const principal = parseFloat(loan.principal_amount);
  const interest = principal * (parseFloat(loan.interest_rate) / 100);
  const totalRepayment = principal + interest;
  const weeklyInstallment = parseFloat((totalRepayment / weeks).toFixed(2));

  for (let i = 0; i < weeks; i++) {
    schedule.push({
      week_no: i + 1,
      repayment_date: format(
        addWeeks(DateTime.fromISO(loan.repayment_start_date, { zone: "Africa/Nairobi" }).toJSDate(), i),
        "yyyy-MM-dd",
      ),
      amount_paid: null, // or 0 if you want, but null/empty is best for blank cell
      remaining_balance: i === 0 ? totalRepayment : null, // Only first week gets the total
      total_amount: totalRepayment,
      status: "pending",
      payment_date: null,
      collector_id: null,
      collector_name: null,
      paid_amount: null,
      paid_date: null,
      payment_type: null,
    });
  }
  return schedule;
}

/**
 * Derives the status of a repayment schedule row based on due_date, paid_date, and today
 * @param {object} row - Repayment schedule row
 * @returns {string} status
 */
export function deriveRepaymentStatus(row) {
  const today = DateTime.utc().setZone("Africa/Nairobi").toISODate();
  if (row.paid_date) return "paid";
  if (row.repayment_date === today) return "due";
  if (row.repayment_date < today) return "overdue";
  return "pending";
}

/**
 * Generate a unique sequential loan ID in LID0001 format
 * Uses user-specific sequential numbering that continues beyond LID9999
 * Each user gets their own sequence starting from LID0001
 * This ensures no duplicates by using database transactions and retry logic
 */
export const generateUniqueLoanId = async (userId) => {
  const maxRetries = 10;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      // Use a transaction to ensure atomicity
      const result = await db.sequelize.transaction(async (t) => {
        // Get the highest loan ID for this specific user
        const lastLoan = await db.loan.findOne({
          where: { user_id: userId },
          order: [["loan_id", "DESC"]],
          transaction: t,
          lock: true // Lock the row to prevent race conditions
        });

        let nextNumber = 1;
        if (lastLoan?.loan_id) {
          const lastNumber = parseInt(lastLoan.loan_id.replace("LID", ""));
          if (!isNaN(lastNumber)) {
            nextNumber = lastNumber + 1;
          }
        }

        // Format: LID + number (no padding limit, continues beyond 9999)
        const proposedLoanId = `LID${nextNumber}`;
        
        // Double-check for uniqueness within the transaction
        const existingLoan = await db.loan.findOne({
          where: { loan_id: proposedLoanId },
          transaction: t
        });
        
        if (existingLoan) {
          throw new Error("ID collision detected");
        }
        
        return proposedLoanId;
      });
      
      return result;
    } catch (error) {
      if (attempt === maxRetries - 1) {
        // If all retries failed, use timestamp-based fallback
        const timestamp = Date.now();
        const randomSuffix = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
        return `LID${timestamp}${randomSuffix}`;
      }
      // Wait a bit before retrying to avoid race conditions
      await new Promise(resolve => setTimeout(resolve, 10));
    }
  }
};

/**
 * Generate a unique sequential form ID in FID001 format
 * Uses user-specific sequential numbering that continues beyond FID999
 * Each user gets their own sequence starting from FID001
 */
export const generateUniqueFormId = async (userId) => {
  const maxRetries = 10;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      // Use a transaction to ensure atomicity
      const result = await db.sequelize.transaction(async (t) => {
        // Get the highest form ID for this specific user
        const lastForm = await db.form.findOne({
          where: { user_id: userId },
          order: [["form_number", "DESC"]],
          transaction: t,
          lock: true // Lock the row to prevent race conditions
        });

        let nextNumber = 1;
        if (lastForm?.form_number) {
          const lastNumber = parseInt(lastForm.form_number.replace("FID", ""));
          if (!isNaN(lastNumber)) {
            nextNumber = lastNumber + 1;
          }
        }

        // Format: FID + number (no padding limit, continues beyond 999)
        const proposedFormId = `FID${nextNumber}`;
        
        // Double-check for uniqueness within the transaction
        const existingForm = await db.form.findOne({
          where: { form_number: proposedFormId },
          transaction: t
        });
        
        if (existingForm) {
          throw new Error("Form ID collision detected");
        }
        
        return proposedFormId;
      });
      
      return result;
    } catch (error) {
      if (attempt === maxRetries - 1) {
        // If all retries failed, use timestamp-based fallback
        const timestamp = Date.now();
        const randomSuffix = Math.floor(Math.random() * 999).toString().padStart(3, '0');
        return `FID${timestamp}${randomSuffix}`;
      }
      // Wait a bit before retrying to avoid race conditions
      await new Promise(resolve => setTimeout(resolve, 10));
    }
  }
};

/**
 * Generate a unique sequential member ID in MID001 format
 * Uses user-specific sequential numbering that continues beyond MID999
 * Each user gets their own sequence starting from MID001
 */
export const generateUniqueMemberId = async (userId) => {
  const maxRetries = 10;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      // Use a transaction to ensure atomicity
      const result = await db.sequelize.transaction(async (t) => {
        // Get the highest member ID for this specific user
        const lastMember = await db.member.findOne({
          where: { user_id: userId },
          order: [["member_id", "DESC"]],
          transaction: t,
          lock: true // Lock the row to prevent race conditions
        });

        let nextNumber = 1;
        if (lastMember?.member_id) {
          const lastNumber = parseInt(lastMember.member_id.replace("MID", ""));
          if (!isNaN(lastNumber)) {
            nextNumber = lastNumber + 1;
          }
        }

        // Format: MID + number (no padding limit, continues beyond 999)
        const proposedMemberId = `MID${nextNumber}`;
        
        // Double-check for uniqueness within the transaction
        const existingMember = await db.member.findOne({
          where: { member_id: proposedMemberId },
          transaction: t
        });
        
        if (existingMember) {
          throw new Error("Member ID collision detected");
        }
        
        return proposedMemberId;
      });
      
      return result;
    } catch (error) {
      if (attempt === maxRetries - 1) {
        // If all retries failed, use timestamp-based fallback
        const timestamp = Date.now();
        const randomSuffix = Math.floor(Math.random() * 999).toString().padStart(3, '0');
        return `MID${timestamp}${randomSuffix}`;
      }
      // Wait a bit before retrying to avoid race conditions
      await new Promise(resolve => setTimeout(resolve, 10));
    }
  }
};

