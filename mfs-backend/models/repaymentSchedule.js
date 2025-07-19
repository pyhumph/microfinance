export default (sequelize, DataTypes) => {
  const RepaymentSchedule = sequelize.define(
    "repayment_schedule",
    {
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
      repayment_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      amount_paid: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0,
      },
      remaining_balance: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },
      total_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("pending", "paid", "overdue"),
        defaultValue: "pending",
      },
      payment_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      collector_id: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      collector_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      paid_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0,
      },
      paid_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      payment_type: {
        type: DataTypes.ENUM("normal", "double", "advance", "penalty"),
        allowNull: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
      },
    },
    {
      indexes: [
        {
          unique: true,
          fields: ["loan_id", "week_no"],
        },
      ],
    },
  );

  // Define associations
  RepaymentSchedule.associate = (models) => {
    RepaymentSchedule.belongsTo(models.user, {
      foreignKey: "user_id",
      as: "user",
    });
    RepaymentSchedule.belongsTo(models.loan, {
      foreignKey: "loan_id",
      targetKey: "loan_id",
      as: "loan",
    });
  };

  return RepaymentSchedule;
};

