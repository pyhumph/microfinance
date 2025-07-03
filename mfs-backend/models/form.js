export default (sequelize, DataTypes) => {
    const Form = sequelize.define('Form', {
      form_number: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      member_id: {
        type: DataTypes.STRING,
        allowNull: false
      },
      issued_by: {
        type: DataTypes.STRING,
        allowNull: false
      },
      date_issued: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },
      form_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },
      loan_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      status: {
        type: DataTypes.ENUM('issued', 'returned', 'expired'),
        defaultValue: 'issued'
      }
      // Remove file_path from here if not needed
    }, {
      hooks: {
        beforeValidate: async (form) => {
          if (!form.id && !form.form_number) {
            const lastForm = await Form.findOne({
              order: [['createdAt', 'DESC']],
            });
            
            let nextNumber = 1;
            if (lastForm?.form_number) {
              const lastNumber = parseInt(lastForm.form_number.replace('FID', ''));
              if (!isNaN(lastNumber)) {
                nextNumber = lastNumber + 1;
              }
            }
            
            form.form_number = `FID${nextNumber.toString().padStart(3, '0')}`;
          }
          
          if (form.loan_amount) {
            const amount = parseFloat(form.loan_amount);
            if (amount <= 599999) {
              form.form_price = 10000;
            } else if (amount <= 1499999) {
              form.form_price = 15000;
            } else {
              form.form_price = 20000;
            }
          }
        }
      }
    });
  
    Form.associate = (models) => {
      Form.belongsTo(models.Member, {
        foreignKey: 'member_id',
        targetKey: 'member_id',
        as: 'member'
      });
    };
  
    return Form;
  };