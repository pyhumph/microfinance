export default (sequelize, DataTypes) => {
  const Repayment = sequelize.define(
    "repayment",
    {
      repayment_id: {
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
      week_start: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      weeks_covered: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      amount_paid: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      payment_type: {
        type: DataTypes.ENUM("normal", "double", "advance", "penalty"),
        allowNull: false,
      },
      collected_by: {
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
        beforeValidate: async (repayment) => {
          if (!repayment.repayment_id) {
            const last = await repayment.constructor.findOne({
              order: [["createdAt", "DESC"]],
            });
            let nextNumber = 1;
            if (last?.repayment_id) {
              const lastNumber = parseInt(last.repayment_id.replace("RID", ""));
              if (!isNaN(lastNumber)) {
                nextNumber = lastNumber + 1;
              }
            }
            repayment.repayment_id = `RID${nextNumber.toString().padStart(3, "0")}`;
          }
        },
      },
    },
  );
  Repayment.associate = (models) => {
    Repayment.belongsTo(models.user, {
      foreignKey: "user_id",
      as: "user",
    });
    Repayment.belongsTo(models.loan, {
      foreignKey: "loan_id",
      targetKey: "loan_id",
      as: "loan",
    });
  };
  return Repayment;
}; 