export default (sequelize, DataTypes) => {
    const PaymentRecord = sequelize.define('PaymentRecord', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      payment_id: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
        defaultValue: () => `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      },
      loan_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'Loans',
          key: 'id'
        }
      },
      week_number: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
          max: 52
        }
      },
      due_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },
      amount_due: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          min: 0
        }
      },
      amount_paid: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
        validate: {
          min: 0
        }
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
    },  {
      hooks: {
        beforeCreate: (record) => {
          // Generate unique payment_id
          record.payment_id = `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        }
      },
      indexes: [
        {
          fields: ['loan_id']
        },
        {
          fields: ['due_date']
        },
        {
          fields: ['status']
        },
        {
          fields: ['loan_id', 'week_number'],
          unique: true
        }
      ]
    });
  
    PaymentRecord.associate = (models) => {
      PaymentRecord.belongsTo(models.Loan, {
        foreignKey: {
          name: 'loan_id',
          allowNull: false
        },
        onDelete: 'CASCADE'
      });
    };
  
    return PaymentRecord;
  };