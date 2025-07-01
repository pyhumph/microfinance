export default (sequelize, DataTypes) => {
  const Group = sequelize.define(
    "Group",
    {
      group_number: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },
    },
    {
      hooks: {
        beforeValidate: async (group) => {
          if (!group.group_number) {
            const lastGroup = await Group.findOne({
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

  return Group;
};
