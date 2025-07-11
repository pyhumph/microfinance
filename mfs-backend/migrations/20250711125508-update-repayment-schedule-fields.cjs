'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('repayment_schedules', 'paid_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
    await queryInterface.addColumn('repayment_schedules', 'paid_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    await queryInterface.addColumn('repayment_schedules', 'payment_type', {
      type: Sequelize.ENUM('normal', 'double', 'advance', 'penalty'),
      allowNull: true,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('repayment_schedules', 'paid_amount');
    await queryInterface.removeColumn('repayment_schedules', 'paid_date');
    await queryInterface.removeColumn('repayment_schedules', 'payment_type');
  }
};
