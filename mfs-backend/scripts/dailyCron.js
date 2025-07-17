import db from '../models/index.js';
import { Op } from 'sequelize';
import { DateTime } from "luxon";

async function runDailyOverdueAndPenaltyJob() {
  const today = DateTime.utc().setZone("Africa/Nairobi").toISODate();
  // 1. Find all active loans
  const loans = await db.loan.findAll({ where: { status: 'active' } });
  for (const loan of loans) {
    // 2. Find overdue repayment schedules (due_date < today, status = 'pending')
    const overdueSchedules = await db.repaymentSchedule.findAll({
      where: {
        loan_id: loan.loan_id,
        repayment_date: { [Op.lt]: today },
        status: 'pending',
      },
    });
    for (const schedule of overdueSchedules) {
      // 3. Mark as overdue
      await schedule.update({ status: 'overdue' });
      // 4. Insert penalty if not already present/paid
      const penaltyExists = await db.penalty.findOne({
        where: {
          loan_id: loan.loan_id,
          week_no: schedule.week_no,
        },
      });
      if (!penaltyExists) {
        await db.penalty.create({
          loan_id: loan.loan_id,
          week_no: schedule.week_no,
          amount: schedule.weekly_due * 0.05, // 5% penalty
          paid: false,
        });
      }
    }
  }
  console.log('Daily overdue/penalty job completed.');
}

// Run if called directly
if (require.main === module) {
  runDailyOverdueAndPenaltyJob().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
} 