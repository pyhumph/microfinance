export default (sequelize, DataTypes) => {
  const Group = sequelize.define(
    "group",
    {
      group_number: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
      },
    },
    {
      hooks: {
        beforeValidate: async (group) => {
          if (!group.id && !group.group_number) {
            const lastGroup = await group.constructor.findOne({
              order: [["createdAt", "DESC"]],
            });
            let nextNumber = 1;
            if (lastGroup?.group_number) {
              const lastNumber = parseInt(
                lastGroup.group_number.replace("GRP", ""),
              );
              if (!isNaN(lastNumber)) {
                nextNumber = lastNumber + 1;
              }
            }
            group.group_number = `GRP${nextNumber.toString().padStart(3, "0")}`;
          }
        },
      },
    },
  );

  // Define associations
  Group.associate = (models) => {
    Group.hasMany(models.member, {
      foreignKey: "groupId",
      as: "members",
    });
    Group.belongsTo(models.user, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return Group;
}; 