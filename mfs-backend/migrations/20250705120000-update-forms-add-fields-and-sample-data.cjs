module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Remove member_id
    await queryInterface.removeColumn('Forms', 'member_id');
    // Add new fields
    await queryInterface.addColumn('Forms', 'full_name', {
      type: Sequelize.STRING,
      allowNull: false,
    });
    await queryInterface.addColumn('Forms', 'phone_number', {
      type: Sequelize.STRING,
      allowNull: false,
    });
    await queryInterface.addColumn('Forms', 'address', {
      type: Sequelize.STRING,
      allowNull: false,
    });
    await queryInterface.addColumn('Forms', 'gender', {
      type: Sequelize.ENUM('Male', 'Female', 'Other'),
      allowNull: false,
    });
    // Insert 12 sample forms
    const forms = [];
    for (let i = 1; i <= 12; i++) {
      forms.push({
        form_number: `FID${String(i).padStart(3, '0')}`,
        full_name: `Sample User ${i}`,
        phone_number: `+255 700 000 00${i}`,
        address: `Sample Address ${i}`,
        gender: i % 2 === 0 ? 'Male' : 'Female',
        issued_by: 'System',
        date_issued: new Date().toISOString().split('T')[0],
        form_price: 10000 + i * 1000,
        loan_amount: 500000 + i * 10000,
        reason: null,
        status: 'issued',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    await queryInterface.bulkInsert('Forms', forms);
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Forms', { full_name: { [Sequelize.Op.like]: 'Sample User %' } });
    await queryInterface.removeColumn('Forms', 'full_name');
    await queryInterface.removeColumn('Forms', 'phone_number');
    await queryInterface.removeColumn('Forms', 'address');
    await queryInterface.removeColumn('Forms', 'gender');
    await queryInterface.addColumn('Forms', 'member_id', {
      type: Sequelize.STRING,
      allowNull: false,
    });
  }
}; 