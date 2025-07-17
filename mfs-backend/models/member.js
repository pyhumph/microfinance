import { DateTime } from "luxon";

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
    },
    {
      hooks: {
        beforeValidate: async (member) => {
          if (!member.id && !member.member_id) {
            const lastMember = await member.constructor.findOne({
              order: [["createdAt", "DESC"]],
            });
            let nextNumber = 1;
            if (lastMember?.member_id) {
              const lastNumber = parseInt(
                lastMember.member_id.replace("MEM", ""),
              );
              if (!isNaN(lastNumber)) {
                nextNumber = lastNumber + 1;
              }
            }
            member.member_id = `MID${nextNumber.toString().padStart(3, "0")}`;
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
  };

  return Member;
}; 