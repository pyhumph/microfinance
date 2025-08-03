'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Increase refreshToken column size to accommodate full JWT tokens
    await queryInterface.changeColumn('users', 'refreshToken', {
      type: Sequelize.STRING(1000),
      allowNull: true,
    });

    // Also increase twoFactorSecret column size for consistency
    await queryInterface.changeColumn('users', 'twoFactorSecret', {
      type: Sequelize.STRING(1000),
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Revert refreshToken column size
    await queryInterface.changeColumn('users', 'refreshToken', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });

    // Revert twoFactorSecret column size
    await queryInterface.changeColumn('users', 'twoFactorSecret', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });
  }
}; 