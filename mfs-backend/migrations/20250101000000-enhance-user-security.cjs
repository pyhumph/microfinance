'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('users', 'role', {
      type: Sequelize.ENUM('user', 'admin', 'manager'),
      defaultValue: 'user',
      allowNull: false,
    });

    await queryInterface.addColumn('users', 'emailVerifiedAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'lastLoginAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'lastLoginIP', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'isActive', {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
    });

    await queryInterface.addColumn('users', 'passwordChangedAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'failedLoginAttempts', {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    });

    await queryInterface.addColumn('users', 'lastFailedLoginAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'accountLockedAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'securityQuestions', {
      type: Sequelize.JSON,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'twoFactorEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn('users', 'twoFactorSecret', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Add indexes for better performance
    await queryInterface.addIndex('users', ['role']);
    await queryInterface.addIndex('users', ['isVerified']);
    await queryInterface.addIndex('users', ['isActive']);
    await queryInterface.addIndex('users', ['lastLoginAt']);
  },

  down: async (queryInterface, Sequelize) => {
    // Remove indexes
    await queryInterface.removeIndex('users', ['role']);
    await queryInterface.removeIndex('users', ['isVerified']);
    await queryInterface.removeIndex('users', ['isActive']);
    await queryInterface.removeIndex('users', ['lastLoginAt']);

    // Remove columns
    await queryInterface.removeColumn('users', 'twoFactorSecret');
    await queryInterface.removeColumn('users', 'twoFactorEnabled');
    await queryInterface.removeColumn('users', 'securityQuestions');
    await queryInterface.removeColumn('users', 'accountLockedAt');
    await queryInterface.removeColumn('users', 'lastFailedLoginAt');
    await queryInterface.removeColumn('users', 'failedLoginAttempts');
    await queryInterface.removeColumn('users', 'passwordChangedAt');
    await queryInterface.removeColumn('users', 'isActive');
    await queryInterface.removeColumn('users', 'lastLoginIP');
    await queryInterface.removeColumn('users', 'lastLoginAt');
    await queryInterface.removeColumn('users', 'emailVerifiedAt');
    await queryInterface.removeColumn('users', 'role');

    // Remove ENUM type
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS enum_users_role;');
  }
}; 