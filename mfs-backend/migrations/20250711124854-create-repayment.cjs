'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('repayments', {
      repayment_id: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
        primaryKey: true,
      },
      loan_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'loans',
          key: 'loan_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      week_start: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      weeks_covered: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      amount_paid: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      payment_type: {
        type: Sequelize.ENUM('normal', 'double', 'advance', 'penalty'),
        allowNull: false,
      },
      collected_by: {
        type: Sequelize.STRING,
        allowNull: false,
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
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('repayments');
  }
};
