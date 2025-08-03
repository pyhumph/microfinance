'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('loan_guarantors', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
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
      guarantor_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'guarantors',
          key: 'guarantor_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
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
    await queryInterface.dropTable('loan_guarantors');
  }
};
