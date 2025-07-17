import db from "../models/index.js";
import { Sequelize } from "sequelize";
import { DateTime } from "luxon";
import { updateLoanStatusIfCompleted } from "./loanController.js";

// Helper: get pending weeks for a loan
async function getPendingWeeks(loan_id) {
  return db.repayment_schedule.findAll({
    where: { loan_id, status: "pending" },
    order: [["week_no", "ASC"]],
  });
}

// POST /api/loans/:id/repayments
export const collect = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const { id: loan_id } = req.params;
    const { amount_paid, payment_type, week_numbers, collected_by } = req.body;
    const loan = await db.loan.findOne({ where: { loan_id } });
    if (!loan) {
      await t.rollback();
      return res.status(404).json({ error: "Loan not found" });
    }
    // Get pending weeks
    let pendingWeeks = await getPendingWeeks(loan_id);
    if (!pendingWeeks.length) {
      await t.rollback();
      return res.status(400).json({ error: "No pending repayments" });
    }
    let weeksToPay = [];
    let totalDue = 0;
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
      // week_numbers: array of week_no to pay in advance
      weeksToPay = pendingWeeks.filter((w) => week_numbers.includes(w.week_no));
      totalDue = weeksToPay.reduce(
        (sum, w) => sum + parseFloat(w.weekly_due),
        0,
      );
    } else if (payment_type === "penalty") {
      // Penalty payment: pay for overdue weeks + penalty
      weeksToPay = pendingWeeks.filter((w) => w.status === "overdue");
      totalDue = weeksToPay.reduce(
        (sum, w) => sum + parseFloat(w.weekly_due),
        0,
      );
      // Add penalty amounts
      const penalties = await db.penalty.findAll({
        where: { loan_id, paid: false },
      });
      totalDue += penalties.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    } else {
      await t.rollback();
      return res.status(400).json({ error: "Invalid payment type" });
    }
    if (amount_paid == null || parseFloat(amount_paid) <= 0) {
      await t.rollback();
      return res
        .status(400)
        .json({ error: "Payment amount must be greater than 0" });
    }
    if (parseFloat(amount_paid) < totalDue) {
      await t.rollback();
      return res
        .status(400)
        .json({ error: "Amount paid is less than required" });
    }

    // Update repayment schedule
    for (const week of weeksToPay) {
      await week.update(
        {
          status: "paid",
          paid_amount: amount_paid,
          amount_paid: amount_paid,
          paid_date: DateTime.utc().setZone("Africa/Nairobi").toJSDate(),
          payment_type,
        },
        { transaction: t },
      );
    }

    // Fetch all weeks, ordered
    const allWeeks = await db.repayment_schedule.findAll({
      where: { loan_id },
      order: [["week_no", "ASC"]],
      transaction: t,
    });

    // Recalculate running balance
    let runningBalance = parseFloat(allWeeks[0].total_amount);
    for (let i = 0; i < allWeeks.length; i++) {
      const week = allWeeks[i];
      const paid = parseFloat(week.paid_amount || week.amount_paid || 0);

      if (week.status === "paid") {
        runningBalance -= paid;
        // For paid weeks, keep their original remaining_balance (don't update)
      } else if (week.status === "pending") {
        // Only update the next pending week's remaining_balance
        await week.update(
          { remaining_balance: runningBalance },
          { transaction: t },
        );
        break; // Only update the first pending week
      }
    }
    // If all weeks are paid or last week remaining_balance is 0, mark loan as completed
    const lastWeek = allWeeks[allWeeks.length - 1];
    if (parseFloat(lastWeek.remaining_balance) === 0) {
      await loan.update(
        {
          status: "completed",
          completed_date: DateTime.utc().setZone("Africa/Nairobi").toJSDate(),
        },
        { transaction: t },
      );
    }
    // Mark penalties as paid if penalty payment
    if (payment_type === "penalty") {
      await db.penalty.update(
        {
          paid: true,
          paid_date: DateTime.utc().setZone("Africa/Nairobi").toJSDate(),
        },
        {
          where: { loan_id, paid: false },
          transaction: t,
        },
      );
    }
    // Record repayment
    await db.repayment.create(
      {
        loan_id,
        week_start: weeksToPay[0].week_no,
        weeks_covered: weeksToPay.length,
        amount_paid,
        remaining_balance: null,
        payment_type,
        collected_by,
      },
      { transaction: t },
    );
    await t.commit();

    // After commit, check if loan should be marked as completed
    await updateLoanStatusIfCompleted(loan_id);

    return res.status(200).json({ success: true });
  } catch (err) {
    await t.rollback();
    return res.status(500).json({ error: err.message });
  }
};

// POST /api/repayments/preview
export const preview = async (req, res) => {
  try {
    const { loan_id, amount_paid, payment_type, week_numbers } = req.body;
    const loan = await db.loan.findOne({ where: { loan_id } });
    if (!loan) return res.status(404).json({ error: "Loan not found" });
    let pendingWeeks = await getPendingWeeks(loan_id);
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
      penalties = await db.penalty.findAll({ where: { loan_id, paid: false } });
      totalDue += penalties.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    } else {
      return res.status(400).json({ error: "Invalid payment type" });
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
