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

