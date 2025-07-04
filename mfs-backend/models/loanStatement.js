// models/paymentRecord.js
export default (sequelize, DataTypes) => {
    const PaymentRecord = sequelize.define('PaymentRecord', {
      loan_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      week_number: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      due_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },
      amount_due: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },
      amount_paid: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
      },
      payment_date: {
        type: DataTypes.DATEONLY
      },
      status: {
        type: DataTypes.ENUM('pending', 'paid', 'overdue'),
        defaultValue: 'pending'
      },
      collector_id: {
        type: DataTypes.STRING
      },
      collector_name: {
        type: DataTypes.STRING
      }
    });
  
    PaymentRecord.associate = (models) => {
      PaymentRecord.belongsTo(models.Loan, {
        foreignKey: 'loan_id',
        as: 'loan'
      });
    };
  
    return PaymentRecord;
  };