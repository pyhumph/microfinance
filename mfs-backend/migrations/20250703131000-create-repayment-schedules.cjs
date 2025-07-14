"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("repayment_schedule", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      loan_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: "loans",
          key: "loan_id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      week_no: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      repayment_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      amount_paid: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      paid_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0,
      },
      remaining_balance: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      total_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM("pending", "paid", "overdue"),
        defaultValue: "pending",
      },
      payment_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      collector_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      collector_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    // Add unique constraint for loan_id and week_no combination
    await queryInterface.addIndex(
      "repayment_schedule",
      ["loan_id", "week_no"],
      {
        unique: true,
        name: "repayment_schedule_loan_week_unique",
      },
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("repayment_schedule");
  },
};

