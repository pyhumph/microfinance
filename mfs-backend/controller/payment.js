import db from '../models/index.js';

export const recordPayment = async (req, res) => {
  try {
    const { loan_number, week_number, amount_paid, collector_id, collector_name } = req.body;
    
    // Find loan by loan_number
    const loan = await db.Loan.findOne({ 
      where: { loan_number } 
    });
    
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }

    // Find payment record
    const paymentRecord = await db.PaymentRecord.findOne({
      where: { 
        loan_id: loan.id,
        week_number 
      }
    });

    if (!paymentRecord) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    // Update payment record
    await paymentRecord.update({
      amount_paid,
      payment_date: new Date(),
      status: 'paid',
      collector_id,
      collector_name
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
      message: 'Payment recorded successfully'
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      message: 'Failed to record payment',
      error: error.message 
    });
  }
};