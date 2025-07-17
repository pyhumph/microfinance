"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("repayment_schedules", {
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
        allowNull: true,
        defaultValue: 0,
      },
      remaining_balance: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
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
      paid_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      paid_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      payment_type: {
        type: Sequelize.ENUM("normal", "double", "advance", "penalty"),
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

    // Add unique constraint for loan_id and week_no
    await queryInterface.addIndex(
      "repayment_schedules",
      ["loan_id", "week_no"],
      {
        unique: true,
      },
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("repayment_schedules");
  },
};

