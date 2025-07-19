export default (sequelize, DataTypes) => {
  const Guarantor = sequelize.define(
    "guarantor",
    {
      guarantor_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      address: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
      },
    },
    {
      timestamps: true,
      hooks: {
        beforeValidate: async (guarantor) => {
          if (!guarantor.guarantor_id) {
            const last = await guarantor.constructor.findOne({
              order: [["createdAt", "DESC"]],
            });
            let nextNumber = 1;
            if (last?.guarantor_id) {
              const lastNumber = parseInt(last.guarantor_id.replace("GID", ""));
              if (!isNaN(lastNumber)) {
                nextNumber = lastNumber + 1;
              }
            }
            guarantor.guarantor_id = `GID${nextNumber.toString().padStart(3, "0")}`;
          }
        },
      },
    },
  );
  Guarantor.associate = (models) => {
    Guarantor.belongsTo(models.user, {
      foreignKey: "user_id",
      as: "user",
    });
  };
  return Guarantor;
}; 