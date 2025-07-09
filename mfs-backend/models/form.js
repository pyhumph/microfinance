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
        type: DataTypes.ENUM("issued", "returned", "expired"),
        defaultValue: "issued",
      },
    },
    {
      hooks: {
        beforeValidate: async (form) => {
          if (!form.id && !form.form_number) {
            const lastForm = await form.constructor.findOne({
              order: [["createdAt", "DESC"]],
            });
            let nextNumber = 1;
            if (lastForm?.form_number) {
              const lastNumber = parseInt(
                lastForm.form_number.replace("FID", ""),
              );
              if (!isNaN(lastNumber)) {
                nextNumber = lastNumber + 1;
              }
            }
            form.form_number = `FID${nextNumber.toString().padStart(3, "0")}`;
          }
        },
      },
    },
  );
  // No associations, form is independent
  return Form;
};

