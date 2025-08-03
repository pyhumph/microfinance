import { DateTime } from "luxon";
import { generateUniqueMemberId } from "../lib/loanUtils.js";

export default (sequelize, DataTypes) => {
  const Member = sequelize.define(
    "member",
    {
      member_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      gender: {
        type: DataTypes.ENUM("male", "female"),
        allowNull: false,
      },
      dob: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("active", "inactive"),
        defaultValue: "active",
      },
      registrationDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      groupId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: "groups",
          key: "id",
        },
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
      },
    },
    {
      hooks: {
        beforeValidate: async (member) => {
          if (!member.id && !member.member_id) {
            // Use the centralized utility function for member ID generation with user isolation
            member.member_id = await generateUniqueMemberId(member.user_id);
            console.log(`Generated member ID: ${member.member_id} for user ${member.user_id}`);
          }
          
          // Set registration date if not provided
          if (!member.registrationDate) {
            member.registrationDate = DateTime.utc().setZone("Africa/Nairobi").toISODate();
          }
        },
      },
    },
  );

  // Define associations
  Member.associate = (models) => {
    Member.belongsTo(models.group, {
      foreignKey: "groupId",
      as: "group",
    });
    Member.belongsTo(models.user, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return Member;
}; 