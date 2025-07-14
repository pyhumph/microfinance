"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add 'rejected' to the ENUM for status in forms table
    await queryInterface.sequelize.query(`
      ALTER TABLE forms MODIFY COLUMN status ENUM('issued', 'returned', 'expired', 'approved', 'rejected') DEFAULT 'issued';
    `);
  },

  async down(queryInterface, Sequelize) {
    // Remove 'rejected' from the ENUM for status in forms table
    await queryInterface.sequelize.query(`
      ALTER TABLE forms MODIFY COLUMN status ENUM('issued', 'returned', 'expired', 'approved') DEFAULT 'issued';
    `);
  },
};
