import db from "../models/index.js";
import { Op } from "sequelize";
import { addWeeks, format } from "date-fns";

// const { Loan, RepaymentSchedule, Member } = db;
const Loan = db.loan;
const RepaymentSchedule = db.repayment_schedule;
const Member = db.member;

export const createLoan = async (req, res) => {
  try {
    const {
      member_id,
      member_name,
      member_phone,
      principal_amount,
      interest_rate = 17.5,
      loan_issued_date,
      issued_by,
      repayment_start_date,
      reason,
    } = req.body;

    // Validate required fields
    if (
      !member_id ||
      !principal_amount ||
      !loan_issued_date ||
      !issued_by ||
      !repayment_start_date
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    // Calculate loan details
    const interest = principal_amount * (interest_rate / 100);
    const total_repayment = principal_amount + interest;
    const processing_fee = principal_amount * 0.07;

    // Create the loan
    const loan = await Loan.create({
      member_id,
      member_name,
      member_phone,
      principal_amount,
      interest_rate,
      total_repayment,
      processing_fee,
      loan_issued_date,
      issued_by,
      repayment_start_date,
      reason,
      status: "active",
    });

    // Generate repayment schedule
    const repaymentSchedules = [];
    const weeklyPayment = total_repayment / 20;
    let remainingBalance = total_repayment;

    for (let i = 0; i < 20; i++) {
      const paymentDate = addWeeks(new Date(repayment_start_date), i + 1);
      remainingBalance -= weeklyPayment;

      repaymentSchedules.push({
        loan_id: loan.loan_id,
        week_no: i + 1,
        repayment_date: format(paymentDate, "yyyy-MM-dd"),
        amount_paid: weeklyPayment,
        remaining_balance: Math.max(0, remainingBalance),
        total_amount: total_repayment,
        status: "pending",
      });
    }

    // Save repayment schedules
    await RepaymentSchedule.bulkCreate(repaymentSchedules);

    res.status(201).json({
      success: true,
      message: "Loan created successfully",
      data: {
        loan,
        repayment_schedules: repaymentSchedules,
      },
    });
  } catch (error) {
    console.error("Error creating loan:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create loan",
      error: error.message,
    });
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

    res.json({
      success: true,
      data: schedules,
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

