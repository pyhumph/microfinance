import db from "../models/index.js";
import { Op } from "sequelize";
import { addWeeks, format } from "date-fns";
import { memberHasActiveLoan, generateWeeklySchedule, deriveRepaymentStatus } from '../lib/loanUtils.js';
import { Sequelize } from 'sequelize';

// const { Loan, RepaymentSchedule, Member } = db;
const Loan = db.loan;
const RepaymentSchedule = db.repayment_schedule;
const Member = db.member;

export const validateDraft = async (req, res) => {
  try {
    const { member_id } = req.body;
    if (!member_id) {
      return res.status(400).json({ error: 'member_id is required' });
    }
    const hasActive = await memberHasActiveLoan(member_id);
    if (hasActive) {
      return res.status(409).json({ error: 'Member already has an active loan' });
    }
    return res.status(200).json({ valid: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

export const create = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const { member_id, principal_amount, interest_rate, loan_issued_date, issued_by, repayment_start_date, reason, guarantors } = req.body;
    // Eligibility check
    if (await memberHasActiveLoan(member_id)) {
      await t.rollback();
      return res.status(409).json({ error: 'Member already has an active loan' });
    }
    // Create loan
    const loan = await db.loan.create({
      member_id,
      principal_amount,
      interest_rate,
      loan_issued_date,
      issued_by,
      repayment_start_date,
      reason,
      status: 'active',
    }, { transaction: t });
    // Generate and bulk create repayment schedule
    const schedule = generateWeeklySchedule(loan, 20).map(item => ({
      ...item,
      loan_id: loan.loan_id,
    }));
    await db.repaymentSchedule.bulkCreate(schedule, { transaction: t });
    // Handle guarantors (up to 3)
    if (Array.isArray(guarantors) && guarantors.length > 0) {
      for (const g of guarantors.slice(0, 3)) {
        let guarantor = await db.guarantor.findOne({ where: { phone: g.phone }, transaction: t });
        if (!guarantor) {
          guarantor = await db.guarantor.create({ name: g.name, address: g.address, phone: g.phone }, { transaction: t });
        }
        await db.loan_guarantor.create({ loan_id: loan.loan_id, guarantor_id: guarantor.guarantor_id }, { transaction: t });
      }
    }
    await t.commit();
    return res.status(201).json({ loan });
  } catch (err) {
    await t.rollback();
    return res.status(500).json({ error: err.message });
  }
};

export const getLoans = async (req, res) => {
  try {
    const loans = await Loan.findAll({
      include: [
        {
          model: Member,
          as: "member",
          attributes: ["member_id", "name", "phone"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json({
      success: true,
      data: loans,
    });
  } catch (error) {
    console.error("Error fetching loans:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch loans",
      error: error.message,
    });
  }
};

export const getLoanById = async (req, res) => {
  try {
    const { loan_id } = req.params;

    const loan = await Loan.findOne({
      where: { loan_id },
      include: [
        {
          model: Member,
          as: "member",
          attributes: ["member_id", "name", "phone"],
        },
        {
          model: RepaymentSchedule,
          as: "repayment_schedules",
          order: [["week_no", "ASC"]],
        },
      ],
    });

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    res.json({
      success: true,
      data: loan,
    });
  } catch (error) {
    console.error("Error fetching loan:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch loan",
      error: error.message,
    });
  }
};

export const getRepaymentSchedule = async (req, res) => {
  try {
    const { loan_id } = req.params;
    const schedules = await RepaymentSchedule.findAll({
      where: { loan_id },
      order: [["week_no", "ASC"]],
    });
    if (schedules.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Repayment schedule not found",
      });
    }
    // Compute status dynamically
    const data = schedules.map(s => ({
      ...s.toJSON(),
      status: deriveRepaymentStatus(s),
    }));
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Error fetching repayment schedule:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch repayment schedule",
      error: error.message,
    });
  }
};

export const updateLoanStatus = async (req, res) => {
  try {
    const { loan_id } = req.params;
    const { status } = req.body;

    const loan = await Loan.findOne({
      where: { loan_id },
    });

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    await loan.update({ status });

    res.json({
      success: true,
      message: "Loan status updated successfully",
      data: loan,
    });
  } catch (error) {
    console.error("Error updating loan status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update loan status",
      error: error.message,
    });
  }
};

export const deleteLoan = async (req, res) => {
  try {
    const { loan_id } = req.params;

    const loan = await Loan.findOne({
      where: { loan_id },
    });

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    // Delete associated repayment schedules first
    await RepaymentSchedule.destroy({
      where: { loan_id },
    });

    // Delete the loan
    await loan.destroy();

    res.json({
      success: true,
      message: "Loan deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting loan:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete loan",
      error: error.message,
    });
  }
};

