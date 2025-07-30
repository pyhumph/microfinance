import db from "../models/index.js";
import { Sequelize } from "sequelize";
import { DateTime } from "luxon";
import { updateLoanStatusIfCompleted } from "./loanController.js";

// Helper: get pending weeks for a loan
async function getPendingWeeks(loan_id, user_id) {
  return db.repayment_schedule.findAll({
    where: { loan_id, user_id, status: "pending" },
    order: [["week_no", "ASC"]],
  });
}

// POST /api/loans/:id/repayments
export const collect = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const { id: loan_id } = req.params;
    const { amount_paid, payment_type, week_numbers, collected_by, penalty_amount } = req.body;
    const user_id = req.user.id;
    // Get loan and validate
    const loan = await db.loan.findOne({ where: { loan_id, user_id }, transaction: t });
    if (!loan) {
      await t.rollback();
      return res.status(404).json({ error: "Loan not found" });
    }
    // Get all repayment schedules ordered by week_no
    const allWeeks = await db.repayment_schedule.findAll({
      where: { loan_id, user_id },
      order: [["week_no", "ASC"]],
      transaction: t,
    });
    // Calculate current running balance by summing all paid amounts
    let runningBalance = parseFloat(loan.total_repayment);
    for (const week of allWeeks) {
      if (week.status === 'paid') {
        runningBalance -= parseFloat(week.paid_amount || week.amount_paid || 0);
      }
    }
    // Get pending weeks and validate
    const pendingWeeks = allWeeks.filter(w => w.status === 'pending');
    if (!pendingWeeks.length) {
      await t.rollback();
      return res.status(400).json({ error: "No pending repayments" });
    }
    // Determine which weeks to pay and calculate total due
    let weeksToPay = [];
    let totalDue = 0;
    // Calculate weekly payment dynamically based on loan total and number of weeks
    const totalWeeks = allWeeks.length;
    const weeklyPayment = parseFloat((parseFloat(loan.total_repayment) / totalWeeks).toFixed(2));
    if (payment_type === "normal") {
      weeksToPay = [pendingWeeks[0]];
      totalDue = weeklyPayment;
    } else if (payment_type === "double") {
      if (!Array.isArray(week_numbers) || week_numbers.length < 2) {
        await t.rollback();
        return res.status(400).json({ error: "Select at least 2 weeks for double payment" });
      }
      weeksToPay = pendingWeeks.slice(0, 2); // Pay next two weeks
      totalDue = weeklyPayment * 2;
    } else if (payment_type === "advance") {
      weeksToPay = pendingWeeks.filter((w) => week_numbers.includes(w.week_no));
      totalDue = weeklyPayment * weeksToPay.length;
    } else if (payment_type === "penalty") {
      weeksToPay = pendingWeeks.filter((w) => w.status === "overdue");
      totalDue = weeklyPayment * weeksToPay.length;
      const penalties = await db.penalty.findAll({ where: { loan_id, user_id, paid: false }, transaction: t });
      totalDue += penalties.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    } else {
      await t.rollback();
      return res.status(400).json({ error: "Invalid payment type" });
    }
    
    // Add penalty amount to total due if provided
    if (penalty_amount && parseFloat(penalty_amount) > 0) {
      totalDue += parseFloat(penalty_amount);
    }
    
    // Validate payment amount - remove restriction on amount matching
    if (amount_paid == null || parseFloat(amount_paid) <= 0) {
      await t.rollback();
      return res.status(400).json({ error: "Payment amount must be greater than 0" });
    }
    
    // Process payments for each week
    const amountPerWeek = parseFloat(amount_paid) / weeksToPay.length;
    for (const week of weeksToPay) {
      const newBalance = runningBalance - amountPerWeek;
      await week.update({
        status: "paid",
        paid_amount: amountPerWeek,
        amount_paid: amountPerWeek,
        paid_date: DateTime.utc().setZone("Africa/Nairobi").toJSDate(),
        payment_type,
        remaining_balance: newBalance,
      }, { transaction: t });
      runningBalance = newBalance; // Update running balance
    }
    // Update the next pending week's remaining_balance
    const nextPendingWeek = allWeeks.find(w => 
      w.status === 'pending' && 
      (!weeksToPay.some(p => p.week_no === w.week_no))
    );
    if (nextPendingWeek) {
      await nextPendingWeek.update(
        { remaining_balance: runningBalance },
        { transaction: t }
      );
    }
    
    // Create penalty record if penalty amount is provided
    if (penalty_amount && parseFloat(penalty_amount) > 0) {
      await db.penalty.create({
        loan_id,
        user_id,
        amount: penalty_amount,
        week_no: weeksToPay[0]?.week_no || 1,
        reason: "Late payment penalty",
        paid: true,
        paid_date: DateTime.utc().setZone("Africa/Nairobi").toJSDate(),
      }, { transaction: t });
    }
    
    // Mark penalties as paid if penalty payment
    if (payment_type === "penalty") {
      await db.penalty.update(
        {
          paid: true,
          paid_date: DateTime.utc().setZone("Africa/Nairobi").toJSDate(),
        },
        { where: { loan_id, user_id, paid: false }, transaction: t }
      );
    }
    // Record repayment
    await db.repayment.create(
      {
        loan_id,
        week_start: weeksToPay[0].week_no,
        weeks_covered: weeksToPay.length,
        amount_paid,
        remaining_balance: runningBalance,
        payment_type,
        collected_by,
        user_id,
      },
      { transaction: t }
    );
    // Check if loan should be marked as completed
    if (runningBalance <= 0) {
      await loan.update(
        {
          status: "completed",
          completed_date: DateTime.utc().setZone("Africa/Nairobi").toJSDate(),
        },
        { transaction: t }
      );
    }
    await t.commit();
    return res.status(200).json({ success: true });
  } catch (err) {
    await t.rollback();
    return res.status(500).json({ error: err.message });
  }
};

// POST /api/repayments/preview
export const preview = async (req, res) => {
  try {
    const { loan_id, amount_paid, payment_type, week_numbers, penalty_amount } = req.body;
    const user_id = req.user.id;
    const loan = await db.loan.findOne({ where: { loan_id, user_id } });
    if (!loan) return res.status(404).json({ error: "Loan not found" });
    let pendingWeeks = await getPendingWeeks(loan_id, user_id);
    let weeksToPay = [];
    let totalDue = 0;
    let penalties = [];
    if (payment_type === "normal") {
      weeksToPay = [pendingWeeks[0]];
      totalDue = parseFloat(pendingWeeks[0].weekly_due);
    } else if (payment_type === "double") {
      weeksToPay = pendingWeeks.slice(0, 2);
      totalDue = weeksToPay.reduce(
        (sum, w) => sum + parseFloat(w.weekly_due),
        0,
      );
    } else if (payment_type === "advance") {
      weeksToPay = pendingWeeks.filter((w) => week_numbers.includes(w.week_no));
      totalDue = weeksToPay.reduce(
        (sum, w) => sum + parseFloat(w.weekly_due),
        0,
      );
    } else if (payment_type === "penalty") {
      weeksToPay = pendingWeeks.filter((w) => w.status === "overdue");
      totalDue = weeksToPay.reduce(
        (sum, w) => sum + parseFloat(w.weekly_due),
        0,
      );
      penalties = await db.penalty.findAll({ where: { loan_id, user_id, paid: false } });
      totalDue += penalties.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    } else {
      return res.status(400).json({ error: "Invalid payment type" });
    }
    
    // Add penalty amount to total due if provided
    if (penalty_amount && parseFloat(penalty_amount) > 0) {
      totalDue += parseFloat(penalty_amount);
    }
    
    const excess = parseFloat(amount_paid) - totalDue;
    return res.status(200).json({
      weeks_covered: weeksToPay.map((w) => w.week_no),
      penalties: penalties.map((p) => ({
        week_no: p.week_no,
        amount: p.amount,
      })),
      total_due: totalDue,
      excess_refund: excess > 0 ? excess : 0,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
