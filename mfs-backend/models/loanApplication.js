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
        allowNull: false,
        validate: {
          notEmpty: true
        }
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
        allowNull: false,
        validate: {
          isDate: true,
          notEmpty: true
        }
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
    }, {
      validate: {
        checkDates() {
          if (new Date(this.repayment_start_date) < new Date(this.disbursed_date)) {
            throw new Error('Repayment start date must be after disbursement date');
          }
        }
      }
    });


    Loan.associate = (models) => {
      // Association with PaymentRecord
      Loan.hasMany(models.PaymentRecord, {
        foreignKey: 'loan_id',
        as: 'payment_records'
      });
  
      // Association with Member
      Loan.belongsTo(models.Member, {
        foreignKey: 'member_id',
        targetKey: 'member_id',
        as: 'member'
      });
    };

    Loan.afterCreate(async (loan, options) => {
      const { sequelize } = loan;
      const paymentRecords = [];
      const weeklyPayment = loan.expected_payment / loan.duration_weeks;
      const startDate = new Date(loan.repayment_start_date);
      
      for (let i = 0; i < loan.duration_weeks; i++) {
        const dueDate = new Date(startDate);
        dueDate.setDate(startDate.getDate() + (7 * (i + 1)));
        
        paymentRecords.push({
          loan_id: loan.id,
          week_number: i + 1,
          due_date: dueDate,
          amount_due: weeklyPayment,
          status: 'pending'
        });
      }
      
      await sequelize.models.PaymentRecord.bulkCreate(paymentRecords, {
        transaction: options.transaction
      });
    });
  
    return Loan;
  };