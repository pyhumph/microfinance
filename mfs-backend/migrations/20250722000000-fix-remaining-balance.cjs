'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Update all repayment schedules to have proper remaining_balance values
    await queryInterface.sequelize.query(`
      UPDATE repayment_schedules 
      SET remaining_balance = total_amount 
      WHERE remaining_balance IS NULL OR remaining_balance = 0
    `);
  },

  async down(queryInterface, Sequelize) {
    // Revert the changes if needed
    await queryInterface.sequelize.query(`
      UPDATE repayment_schedules 
      SET remaining_balance = NULL 
      WHERE week_no > 1
    `);
  }
}; 