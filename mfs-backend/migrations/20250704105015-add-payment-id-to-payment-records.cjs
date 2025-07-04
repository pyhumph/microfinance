'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('PaymentRecords', 'payment_id', {
      type: Sequelize.STRING,
      unique: true,
      allowNull: false
    });
    await queryInterface.addColumn('PaymentRecords', 'receipt_number', {
      type: Sequelize.STRING,
      unique: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('PaymentRecords', 'payment_id');
    await queryInterface.removeColumn('PaymentRecords', 'receipt_number');
  }
};