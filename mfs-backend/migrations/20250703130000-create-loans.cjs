'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('loans', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      loan_id: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      member_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'members',
          key: 'member_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      member_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      member_phone: {
        type: Sequelize.STRING,
        allowNull: false
      },
      principal_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      interest_rate: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 17.5
      },
      total_repayment: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      processing_fee: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      loan_issued_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
        defaultValue: new Date().toISOString().split('T')[0]
      },
      issued_by: {
        type: Sequelize.STRING,
        allowNull: false
      },
      repayment_start_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('active', 'completed'),
        defaultValue: 'active'
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: true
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

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('loans');
  }
}; 