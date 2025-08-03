"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Step 1: Add user_id column as nullable first
    await queryInterface.addColumn("members", "user_id", {
      type: Sequelize.INTEGER,
      allowNull: true, // Start as nullable
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });

    // Step 2: Get the first user (admin) to assign to existing members
    const users = await queryInterface.sequelize.query(
      'SELECT id FROM users ORDER BY id LIMIT 1',
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (users.length > 0) {
      const defaultUserId = users[0].id;
      
      // Step 3: Update all existing members to have the default user_id
      await queryInterface.sequelize.query(
        `UPDATE members SET user_id = ${defaultUserId} WHERE user_id IS NULL`,
        { type: Sequelize.QueryTypes.UPDATE }
      );
    }

    // Step 4: Make user_id NOT NULL after all records have been updated
    await queryInterface.changeColumn("members", "user_id", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("members", "user_id");
  },
}; 