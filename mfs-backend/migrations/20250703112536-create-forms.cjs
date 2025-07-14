"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('forms', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      form_number: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      full_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      phone_number: {
        type: Sequelize.STRING,
        allowNull: false
      },
      address: {
        type: Sequelize.STRING,
        allowNull: false
      },
      gender: {
        type: Sequelize.ENUM('Male', 'Female'),
        allowNull: false
      },
      issued_by: {
        type: Sequelize.STRING,
        allowNull: false
      },
      date_issued: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      form_price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('issued', 'returned', 'expired', 'approved', 'rejected'),
        defaultValue: 'issued'
      },
      approved_by: {
        type: Sequelize.STRING,
        allowNull: true
      },
      approved_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      returned_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      expired_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      status_date: {
        type: Sequelize.DATEONLY,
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
    await queryInterface.dropTable('forms');
  }
};

