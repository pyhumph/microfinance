import db from './models/index.js';
import { Op } from 'sequelize';

async function debugDatabase() {
  console.log('🔍 Debugging Database Connection...\n');

  try {
    // Test database connection
    await db.sequelize.authenticate();
    console.log('✅ Database connection successful');

    // Check if tables exist
    const tables = await db.sequelize.showAllSchemas();
    console.log('📋 Available tables:', tables.map(t => t.name));

    // Test models
    console.log('\n🔍 Testing Models...');
    
    // Test User model
    try {
      const userCount = await db.user.count();
      console.log(`✅ User model working - ${userCount} users found`);
    } catch (error) {
      console.log('❌ User model error:', error.message);
    }

    // Test Loan model
    try {
      const loanCount = await db.loan.count();
      console.log(`✅ Loan model working - ${loanCount} loans found`);
    } catch (error) {
      console.log('❌ Loan model error:', error.message);
    }

    // Test Repayment model
    try {
      const repaymentCount = await db.repayment.count();
      console.log(`✅ Repayment model working - ${repaymentCount} repayments found`);
    } catch (error) {
      console.log('❌ Repayment model error:', error.message);
    }

    // Test RepaymentSchedule model
    try {
      const scheduleCount = await db.repayment_schedule.count();
      console.log(`✅ RepaymentSchedule model working - ${scheduleCount} schedules found`);
    } catch (error) {
      console.log('❌ RepaymentSchedule model error:', error.message);
    }

    // Test Member model
    try {
      const memberCount = await db.member.count();
      console.log(`✅ Member model working - ${memberCount} members found`);
    } catch (error) {
      console.log('❌ Member model error:', error.message);
    }

    // Test Form model
    try {
      const formCount = await db.form.count();
      console.log(`✅ Form model working - ${formCount} forms found`);
    } catch (error) {
      console.log('❌ Form model error:', error.message);
    }

    // Test associations
    console.log('\n🔍 Testing Associations...');
    
    try {
      const testLoan = await db.loan.findOne({
        include: [
          { model: db.member, as: 'member' },
          { model: db.repayment, as: 'repayments' },
          { model: db.repayment_schedule, as: 'repayment_schedules' }
        ]
      });
      
      if (testLoan) {
        console.log('✅ Loan associations working');
        console.log(`   - Member: ${testLoan.member ? 'Found' : 'Not found'}`);
        console.log(`   - Repayments: ${testLoan.repayments ? testLoan.repayments.length : 0}`);
        console.log(`   - Schedules: ${testLoan.repayment_schedules ? testLoan.repayment_schedules.length : 0}`);
      } else {
        console.log('⚠️ No loans found to test associations');
      }
    } catch (error) {
      console.log('❌ Association test error:', error.message);
    }

    // Test a simple query for reports
    console.log('\n🔍 Testing Report Queries...');
    
    try {
      const repayments = await db.repayment.findAll({
        where: {
          createdAt: {
            [Op.between]: ['2024-01-01', '2024-12-31']
          }
        },
        include: [{
          model: db.loan,
          as: 'loan',
          attributes: ['loan_id', 'member_name', 'member_phone']
        }],
        limit: 5
      });
      
      console.log(`✅ Report query working - ${repayments.length} repayments found`);
      
      if (repayments.length > 0) {
        console.log('Sample repayment data:');
        console.log(JSON.stringify(repayments[0], null, 2));
      }
    } catch (error) {
      console.log('❌ Report query error:', error.message);
    }

  } catch (error) {
    console.log('❌ Database connection failed:', error.message);
  } finally {
    await db.sequelize.close();
    console.log('\n🔒 Database connection closed');
  }
}

debugDatabase().catch(console.error); 