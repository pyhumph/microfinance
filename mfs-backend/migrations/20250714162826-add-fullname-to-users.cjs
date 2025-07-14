"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("users", "fullName", {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: "", // You may want to set a default or handle existing rows
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("users", "fullName");
  },
};
