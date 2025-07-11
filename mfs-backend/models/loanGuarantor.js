export default (sequelize, DataTypes) => {
  const LoanGuarantor = sequelize.define(
    "loan_guarantor",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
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
      guarantor_id: {
        type: DataTypes.STRING,
        allowNull: false,
        references: {
          model: "guarantors",
          key: "guarantor_id",
        },
      },
    },
    {
      timestamps: true,
    },
  );
  return LoanGuarantor;
}; 