import db from "../models/index.js";
import { Op } from "sequelize";
import { DateTime } from "luxon";

const Payment = db.repayment;
const Loan = db.loan;
const Member = db.member;

export const recordPayment = async (req, res) => {
  try {
    const {
      loan_id,
      week_number,
      amount_paid,
      payment_date,
      collector_id,
      collector_name,
    } = req.body;

    // Validate required fields
    if (!loan_id || !week_number || !amount_paid) {
      return res.status(400).json({
        success: false,
        message: "Loan ID, week number, and amount are required",
      });
    }

    // Check if loan exists and belongs to the user
    const loan = await Loan.findOne({ 
      where: { 
        loan_id,
        user_id: req.user.id 
      } 
    });
    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    // Check if payment for this week already exists
    const existingPayment = await Payment.findOne({
      where: { 
        loan_id, 
        week_number,
        user_id: req.user.id 
      },
    });

    if (existingPayment) {
      // Update existing payment
      await existingPayment.update({
        amount_paid,
        payment_date: payment_date || DateTime.utc().setZone("Africa/Nairobi").toISODate(),
        collector_id,
        collector_name,
        status: "paid",
      });
    } else {
      // Create new payment record
      await Payment.create({
        loan_id,
        week_number,
        amount_paid,
        payment_date: payment_date || DateTime.utc().setZone("Africa/Nairobi").toISODate(),
        collector_id,
        collector_name,
        status: "paid",
        user_id: req.user.id,
      });
    }

    // Update loan amount_paid
    const totalPaid = await Payment.sum("amount_paid", {
      where: { 
        loan_id,
        user_id: req.user.id 
      },
    });

    await loan.update({ amount_paid: totalPaid });

    res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      data: {
        loan_id,
        week_number,
        amount_paid,
        payment_date: payment_date || DateTime.utc().setZone("Africa/Nairobi").toISODate(),
        collector_name,
      },
    });
  } catch (error) {
    console.error("Error recording payment:", error);
    res.status(500).json({
      success: false,
      message: "Failed to record payment",
      error: error.message,
    });
  }
};

export const getPaymentRecords = async (req, res) => {
  try {
    const payments = await Payment.findAll({
      where: { user_id: req.user.id },
      include: [
        {
          model: Loan,
          as: "loan",
          where: { user_id: req.user.id },
          include: [
            {
              model: Member,
              as: "member",
              attributes: ["member_id", "name"],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error("Error fetching payment records:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch payment records",
      error: error.message,
    });
  }
};

export const getPaymentRecordsByLoan = async (req, res) => {
  try {
    const { loanId } = req.params;

    // First verify the loan belongs to the user
    const loan = await Loan.findOne({
      where: { 
        loan_id: loanId,
        user_id: req.user.id 
      }
    });

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    const payments = await Payment.findAll({
      where: { 
        loan_id: loanId,
        user_id: req.user.id 
      },
      include: [
        {
          model: Loan,
          as: "loan",
          where: { user_id: req.user.id },
          include: [
            {
              model: Member,
              as: "member",
              attributes: ["member_id", "name"],
            },
          ],
        },
      ],
      order: [["week_number", "ASC"]],
    });

    res.json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error("Error fetching payment records:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch payment records",
      error: error.message,
    });
  }
}; 