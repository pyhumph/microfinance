export default (sequelize, DataTypes) => {
  const Penalty = sequelize.define(
    "penalty",
    {
      penalty_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        primaryKey: true,
      },
      loan_id: {
        type: DataTypes.STRING,
        allowNull: false,
        references: {
          model: "loans",
          key: "loan_id",
        },
      },
      week_no: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      paid: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      paid_date: {
        type: DataTypes.DATE,
        allowNull: true,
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
        beforeValidate: async (penalty) => {
          if (!penalty.penalty_id) {
            const last = await penalty.constructor.findOne({
              order: [["createdAt", "DESC"]],
            });
            let nextNumber = 1;
            if (last?.penalty_id) {
              const lastNumber = parseInt(last.penalty_id.replace("PID", ""));
              if (!isNaN(lastNumber)) {
                nextNumber = lastNumber + 1;
              }
            }
            penalty.penalty_id = `PID${nextNumber.toString().padStart(3, "0")}`;
          }
        },
      },
    },
  );
  Penalty.associate = (models) => {
    Penalty.belongsTo(models.user, {
      foreignKey: "user_id",
      as: "user",
    });
  };
  return Penalty;
}; 