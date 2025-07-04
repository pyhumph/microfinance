import db from '../models/index.js';

export const recordPayment = async (req, res) => {
    try {
      const { loan_number, week_number, amount_paid, collector_id, collector_name } = req.body;
      
      // Find loan
      const loan = await db.Loan.findOne({ 
        where: { loan_number },
        include: [{
          model: db.PaymentRecord,
          as: 'payment_records',
          where: { week_number }
        }]
      });
  
      if (!loan?.payment_records?.length) {
        return res.status(404).json({ 
          message: 'Payment record not found',
          details: `No payment record found for loan ${loan_number} week ${week_number}`
        });
      }
  
      const payment = loan.payment_records[0];
      
      // Generate receipt number
      const receiptNumber = `RCPT-${Date.now()}`;
  
      await payment.update({
        amount_paid,
        payment_date: new Date(),
        status: 'paid',
        collector_id,
        collector_name,
        receipt_number: receiptNumber
      });
  
      // Check if all payments are completed
      const pendingPayments = await db.PaymentRecord.count({
        where: { 
          loan_id: loan.id,
          status: 'pending'
        }
      });
  
      if (pendingPayments === 0) {
        await loan.update({ status: 'completed' });
      }
  
      res.json({ 
        success: true,
        message: 'Payment recorded successfully',
        receipt_number: receiptNumber,
        payment_details: {
          loan_number: loan.loan_number,
          member_name: loan.member_name,
          week_number: payment.week_number,
          amount_paid: payment.amount_paid,
          payment_date: payment.payment_date
        }
      });
    }  catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({ 
      message: 'Failed to record payment',
      error: error.message 
    });
  }
};