'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Forms', {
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
      member_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'Members',
          key: 'member_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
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
      loan_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('issued', 'returned', 'expired'),
        defaultValue: 'issued'
      },
      file_path: {
        type: Sequelize.STRING,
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

    // Add index for member_id
    await queryInterface.addIndex('Forms', ['member_id']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Forms');
  }
};