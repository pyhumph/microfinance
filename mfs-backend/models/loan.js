import { generateUniqueLoanId } from "../lib/loanUtils.js";

export default (sequelize, DataTypes) => {
  const Loan = sequelize.define(
    "loan",
    {
      loan_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      member_id: {
        type: DataTypes.STRING,
        allowNull: false,
        references: {
          model: "members",
          key: "member_id",
        },
      },
      member_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      member_phone: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      principal_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      interest_rate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 17.5,
      },
      total_repayment: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      processing_fee: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      loan_issued_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      issued_by: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      repayment_start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("active", "completed"),
        defaultValue: "active",
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      tol: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },
      completed_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
      },
    },
    {
      timestamps: true,
      hooks: {
        beforeValidate: async (loan) => {
          if (!loan.id && !loan.loan_id) {
            // Use the centralized utility function for loan ID generation
            loan.loan_id = await generateUniqueLoanId(loan.user_id);
          }

          // Calculate total repayment if not provided
          if (
            loan.principal_amount &&
            loan.interest_rate &&
            !loan.total_repayment
          ) {
            const interest = loan.principal_amount * (loan.interest_rate / 100);
            loan.total_repayment = loan.principal_amount + interest;
          }

          // Calculate TOL if not provided
          if (
            loan.principal_amount &&
            loan.interest_rate &&
            !loan.tol
          ) {
            const interest = loan.principal_amount * (loan.interest_rate / 100);
            loan.tol = loan.principal_amount + interest;
          }

          // Calculate processing fee if not provided
          if (loan.principal_amount && !loan.processing_fee) {
            loan.processing_fee = loan.principal_amount * 0.07;
          }
        },
      },
    },
  );

  // Define associations
  Loan.associate = (models) => {
    Loan.belongsTo(models.user, {
      foreignKey: "user_id",
      as: "user",
    });
    Loan.belongsTo(models.member, {
      foreignKey: "member_id",
      targetKey: "member_id",
      as: "member",
    });
    Loan.hasMany(models.loan_guarantor, {
      foreignKey: "loan_id",
      as: "guarantors",
    });
    Loan.hasMany(models.repayment_schedule, {
      foreignKey: "loan_id",
      as: "repayment_schedules",
    });
    Loan.hasMany(models.repayment, {
      foreignKey: "loan_id",
      as: "repayments",
    });
    Loan.hasMany(models.penalty, {
      foreignKey: "loan_id",
      as: "penalties",
    });
  };

  return Loan;
};

