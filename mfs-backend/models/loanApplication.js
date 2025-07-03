export default (sequelize, DataTypes) => {
    const Loan = sequelize.define('Loan', {
      loan_number: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      member_id: {
        type: DataTypes.STRING,
        allowNull: false
      },
      member_name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      principal_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },
      processing_fee: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },
      interest_rate: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 17.5
      },
      expected_payment: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },
      disbursed_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },
      repayment_start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },
      duration_weeks: {
        type: DataTypes.INTEGER,
        defaultValue: 20
      },
      status: {
        type: DataTypes.ENUM('pending', 'active', 'completed'),
        defaultValue: 'pending'
      },
      issued_by: {
        type: DataTypes.STRING,
        allowNull: false
      },
      reason: {
        type: DataTypes.STRING
      }
    });
  
    Loan.associate = (models) => {
      Loan.belongsTo(models.Member, {
        foreignKey: 'member_id',
        targetKey: 'member_id',
        as: 'member'
      });
    };
  
    return Loan;
  };