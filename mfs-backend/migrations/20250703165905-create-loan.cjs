'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Loans', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      loan_number: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      member_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'Members',
          key: 'member_id'
        }
      },
      member_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      principal_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      processing_fee: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      interest_rate: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 17.5
      },
      expected_payment: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      disbursed_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      repayment_start_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      duration_weeks: {
        type: Sequelize.INTEGER,
        defaultValue: 20
      },
      status: {
        type: Sequelize.ENUM('pending', 'active', 'completed'),
        defaultValue: 'pending'
      },
      issued_by: {
        type: Sequelize.STRING,
        allowNull: false
      },
      reason: {
        type: Sequelize.STRING
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Loans');
  }
};