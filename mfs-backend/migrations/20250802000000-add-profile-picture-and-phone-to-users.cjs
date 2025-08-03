"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add profile_picture column
    await queryInterface.addColumn("users", "profile_picture", {
      type: Sequelize.STRING,
      allowNull: true,
    });
    
    // Add phone column
    await queryInterface.addColumn("users", "phone", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("users", "profile_picture");
    await queryInterface.removeColumn("users", "phone");
  },
}; 