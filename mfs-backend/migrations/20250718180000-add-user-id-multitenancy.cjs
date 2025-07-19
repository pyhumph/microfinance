"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add user_id to groups
    await queryInterface.addColumn("groups", "user_id", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
    // Add user_id to forms
    await queryInterface.addColumn("forms", "user_id", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
    // Add user_id to loans
    await queryInterface.addColumn("loans", "user_id", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
    // Add user_id to repayments
    await queryInterface.addColumn("repayments", "user_id", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
    // Add user_id to repayment_schedules
    await queryInterface.addColumn("repayment_schedules", "user_id", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
    // Add user_id to penalties
    await queryInterface.addColumn("penalties", "user_id", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
    // Add user_id to guarantors
    await queryInterface.addColumn("guarantors", "user_id", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
    // Add user_id to loan_guarantors
    await queryInterface.addColumn("loan_guarantors", "user_id", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("groups", "user_id");
    await queryInterface.removeColumn("forms", "user_id");
    await queryInterface.removeColumn("loans", "user_id");
    await queryInterface.removeColumn("repayments", "user_id");
    await queryInterface.removeColumn("repayment_schedules", "user_id");
    await queryInterface.removeColumn("penalties", "user_id");
    await queryInterface.removeColumn("guarantors", "user_id");
    await queryInterface.removeColumn("loan_guarantors", "user_id");
  },
}; 