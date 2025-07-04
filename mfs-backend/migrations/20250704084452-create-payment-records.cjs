'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('PaymentRecords', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      loan_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Loans',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      week_number: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      due_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      amount_due: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      amount_paid: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0
      },
      payment_date: {
        type: Sequelize.DATEONLY
      },
      status: {
        type: Sequelize.ENUM('pending', 'paid', 'overdue'),
        defaultValue: 'pending'
      },
      collector_id: {
        type: Sequelize.STRING
      },
      collector_name: {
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

    await queryInterface.addIndex('PaymentRecords', ['loan_id']);
    await queryInterface.addIndex('PaymentRecords', ['due_date']);
    await queryInterface.addIndex('PaymentRecords', ['status']);
    await queryInterface.addIndex('PaymentRecords', ['loan_id', 'week_number'], {
      unique: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('PaymentRecords');
  }
};