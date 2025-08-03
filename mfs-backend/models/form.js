import { DateTime } from "luxon";
import { generateUniqueFormId } from "../lib/loanUtils.js";

export default (sequelize, DataTypes) => {
  const Form = sequelize.define(
    "form",
    {
      form_number: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      full_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      phone_number: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      address: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      gender: {
        type: DataTypes.ENUM("Male", "Female"),
        allowNull: false,
      },
      issued_by: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      date_issued: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      form_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM("issued", "returned", "expired", "approved", "rejected"),
        defaultValue: "issued",
      },
      approved_by: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      approved_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      returned_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      expired_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      status_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
      },
    },
    {
      hooks: {
        beforeValidate: async (form) => {
          if (!form.id && !form.form_number) {
            // Use the centralized utility function for form ID generation with user isolation
            form.form_number = await generateUniqueFormId(form.user_id);
            console.log(`Generated form number: ${form.form_number} for user ${form.user_id}`);
          }
        },
        beforeCreate: async (form) => {
          // Set default status if not provided
          if (!form.status) {
            form.status = "issued";
          }
          
          // Set status_date for non-issued statuses
          if (form.status !== "issued") {
            const today = DateTime.utc().setZone("Africa/Nairobi").toISODate();
            form.status_date = today;
            
            switch (form.status) {
              case 'approved':
                form.approved_date = today;
                break;
              case 'returned':
                form.returned_date = today;
                break;
              case 'expired':
                form.expired_date = today;
                break;
            }
          }
        },
        beforeUpdate: async (form) => {
          // Update status_date when status changes
          if (form.changed('status')) {
            const today = DateTime.utc().setZone("Africa/Nairobi").toISODate();
            
            switch (form.status) {
              case 'approved':
                form.approved_date = today;
                form.status_date = today;
                break;
              case 'returned':
                form.returned_date = today;
                form.status_date = today;
                break;
              case 'expired':
                form.expired_date = today;
                form.status_date = today;
                break;
              case 'rejected':
                form.status_date = today;
                break;
            }
          }
        },
      },
    },
  );
  // Define associations
  Form.associate = (models) => {
    Form.belongsTo(models.user, {
      foreignKey: "user_id",
      as: "user",
    });
    // Add a virtual association to member based on phone number
    Form.belongsTo(models.member, {
      foreignKey: "phone_number",
      targetKey: "phone",
      as: "member",
    });
  };
  return Form;
};

