import db from "../models/index.js";
import { Op } from "sequelize";

const Loan = db.loan;
const Member = db.member;
const Payment = db.repayment;
const RepaymentSchedule = db.repayment_schedule;

export const getLoanStatements = async (req, res) => {
  try {
    const loans = await Loan.findAll({
      include: [
        {
          model: Member,
          as: "member",
          attributes: ["member_id", "name", "phone"],
        },
        {
          model: Payment,
          as: "repayments",
          attributes: ["week_number", "amount_paid", "payment_date", "status"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const loanStatements = loans.map((loan) => {
      const totalPaid = loan.repayments?.reduce((sum, payment) => sum + (payment.amount_paid || 0), 0) || 0;
      const totalRemaining = (loan.total_repayment || 0) - totalPaid;
      
      return {
        loan: {
          id: loan.id,
          loan_id: loan.loan_id,
          member_id: loan.member_id,
          member_name: loan.member?.name,
          principal_amount: loan.principal_amount,
          total_repayment: loan.total_repayment,
          amount_paid: totalPaid,
          status: loan.status,
          issued_date: loan.loan_issued_date,
        },
        total_paid: totalPaid,
        total_remaining: totalRemaining,
        payment_records: loan.repayments || [],
      };
    });

    res.json({
      success: true,
      data: loanStatements,
    });
  } catch (error) {
    console.error("Error fetching loan statements:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch loan statements",
      error: error.message,
    });
  }
};

export const getLoanStatementDetail = async (req, res) => {
  try {
    const { loanNumber } = req.params;

    const loan = await Loan.findOne({
      where: { loan_id: loanNumber },
      include: [
        {
          model: Member,
          as: "member",
          attributes: ["member_id", "name", "phone"],
        },
        {
          model: Payment,
          as: "repayments",
          attributes: ["week_number", "amount_paid", "payment_date", "status", "collector_name"],
          order: [["week_number", "ASC"]],
        },
        {
          model: RepaymentSchedule,
          as: "repayment_schedules",
          attributes: ["week_no", "due_date", "weekly_due", "status"],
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

    const totalPaid = loan.repayments?.reduce((sum, payment) => sum + (payment.amount_paid || 0), 0) || 0;
    const totalRemaining = (loan.total_repayment || 0) - totalPaid;

    // Merge repayment schedule with payment records
    const paymentRecords = loan.repayment_schedules?.map((schedule) => {
      const payment = loan.repayments?.find(p => p.week_number === schedule.week_no);
      return {
        week_number: schedule.week_no,
        due_date: schedule.due_date,
        amount_due: schedule.weekly_due,
        amount_paid: payment?.amount_paid || 0,
        payment_date: payment?.payment_date || null,
        status: payment?.status || schedule.status,
        collector_name: payment?.collector_name || null,
      };
    }) || [];

    res.json({
      success: true,
      data: {
        loan: {
          id: loan.id,
          loan_id: loan.loan_id,
          member_id: loan.member_id,
          member_name: loan.member?.name,
          principal_amount: loan.principal_amount,
          total_repayment: loan.total_repayment,
          amount_paid: totalPaid,
          status: loan.status,
          issued_date: loan.loan_issued_date,
        },
        payment_records: paymentRecords,
        total_paid: totalPaid,
        total_remaining: totalRemaining,
      },
    });
  } catch (error) {
    console.error("Error fetching loan statement detail:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch loan statement detail",
      error: error.message,
    });
  }
}; 