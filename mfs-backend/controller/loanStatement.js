import db from '../models/index.js';

export const getAllLoanStatements = async (req, res) => {
  try {
    const loans = await db.Loan.findAll({
      include: [{
        model: db.PaymentRecord,
        as: 'payment_records',
        attributes: ['id', 'status', 'amount_paid']
      }],
      order: [['disbursed_date', 'DESC']],
      attributes: [
        'id', 'loan_number', 'member_id', 'member_name', 
        'principal_amount', 'disbursed_date', 'duration_weeks',
        'status', 'expected_payment'
      ]
    });
    
    res.json(loans.map(loan => ({
      ...loan.toJSON(),
      weekly_payment: loan.expected_payment / loan.duration_weeks
    })));
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      message: 'Failed to fetch loan statements',
      error: error.message 
    });
  }
};

export const getLoanStatementDetail = async (req, res) => {
    try {
      const loan = await db.Loan.findOne({
        where: { loan_number: req.params.loanNumber },
        include: [{
          model: db.PaymentRecord,
          as: 'payment_records',
          order: [['week_number', 'ASC']]
        }]
      });
  
      if (!loan) {
        return res.status(404).json({ message: 'Loan not found' });
      }
  
      const totalPaid = loan.payment_records.reduce(
        (sum, record) => sum + (record.amount_paid || 0), 0
      );
  
      res.json({
        loan: {
          id: loan.id,
          loan_number: loan.loan_number,
          member_id: loan.member_id,
          member_name: loan.member_name,
          principal_amount: loan.principal_amount,
          disbursed_date: loan.disbursed_date,
          duration_weeks: loan.duration_weeks,
          status: loan.status,
          expected_payment: loan.expected_payment,
          weekly_payment: loan.expected_payment / loan.duration_weeks
        },
        payment_records: loan.payment_records,
        total_paid: totalPaid,
        total_remaining: loan.expected_payment - totalPaid
      });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ 
        message: 'Failed to fetch loan statement',
        error: error.message 
      });
    }
  };