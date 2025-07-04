import db from '../models/index.js';
import { Op } from 'sequelize';

export const getAllLoans = async (req, res) => {
  try {
    const loans = await db.Loan.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getLoanById = async (req, res) => {
  try {
    const loan = await db.Loan.findByPk(req.params.id);
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    res.json(loan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createLoan = async (req, res) => {
    try {
      console.log('Request body:', req.body);
  
      // Validate required fields
      if (!req.body.member_id || !req.body.principal_amount || !req.body.repayment_start_date) {
        return res.status(400).json({ 
          message: 'Missing required fields',
          required: ['member_id', 'principal_amount', 'repayment_start_date']
        });
      }
  
      // Calculate fees
      const principal = parseFloat(req.body.principal_amount);
      if (isNaN(principal)) {
        return res.status(400).json({ message: 'principal_amount must be a valid number' });
      }
  
      const processingFee = principal * 0.07;
      const expectedPayment = principal * 1.175;
  
      // Generate loan number
      const lastLoan = await db.Loan.findOne({ order: [['createdAt', 'DESC']] });
      let nextNumber = 1;
      if (lastLoan?.loan_number) {
        const lastNumber = parseInt(lastLoan.loan_number.replace('LN', ''));
        if (!isNaN(lastNumber)) nextNumber = lastNumber + 1;
      }
      const loanNumber = `LN${nextNumber.toString().padStart(5, '0')}`;
  
      // Create loan with explicit field mapping
      const loanData = {
        loan_number: loanNumber,
        member_id: req.body.member_id,
        member_name: req.body.member_name || 'Unknown',
        principal_amount: principal,
        processing_fee: processingFee,
        interest_rate: 17.5,
        expected_payment: expectedPayment,
        disbursed_date: new Date().toISOString().split('T')[0],
        repayment_start_date: req.body.repayment_start_date,
        duration_weeks: 20, // Fixed 20 weeks
        status: 'pending',
        issued_by: req.user?.username || 'System',
        reason: req.body.reason || null
      };
  
      console.log('Attempting to create loan with:', loanData);
      
      const loan = await db.Loan.create(loanData, {
        fields: [
          'loan_number', 'member_id', 'member_name', 'principal_amount',
          'processing_fee', 'interest_rate', 'expected_payment',
          'disbursed_date', 'repayment_start_date', 'duration_weeks',
          'status', 'issued_by', 'reason'
        ]
      });
  
      console.log('Loan created successfully:', loan.toJSON());
      return res.status(201).json(loan);
    } catch (error) {
      console.error('Detailed error:', {
        message: error.message,
        name: error.name,
        errors: error.errors?.map(e => ({
          message: e.message,
          type: e.type,
          path: e.path,
          value: e.value
        }))
      });
      
      return res.status(400).json({ 
        message: 'Failed to create loan',
        error: error.message,
        details: error.errors?.map(e => e.message) || []
      });
    }
  };

export const createPaymentSchedule = async (loan) => {
  const paymentRecords = [];
  const weeklyPayment = loan.expected_payment / loan.duration_weeks;
  const startDate = new Date(loan.repayment_start_date);
  
  for (let i = 0; i < loan.duration_weeks; i++) {
    const dueDate = new Date(startDate);
    dueDate.setDate(startDate.getDate() + (7 * (i + 1)));
    
    paymentRecords.push({
      loan_id: loan.id,
      week_number: i + 1,
      due_date: dueDate.toISOString().split('T')[0],
      amount_due: weeklyPayment,
      status: 'pending'
    });
  }
  
  await db.PaymentRecord.bulkCreate(paymentRecords);
};

export const updateLoan = async (req, res) => {
  try {
    const loan = await db.Loan.findByPk(req.params.id);
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    
    await loan.update(req.body);
    res.json(loan);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteLoan = async (req, res) => {
  try {
    const loan = await db.Loan.findByPk(req.params.id);
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    await loan.destroy();
    res.json({ message: 'Loan deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getMemberDetails = async (req, res) => {
  try {
    const member = await db.Member.findOne({
      where: { member_id: req.params.memberId }
    });
    
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    
    res.json({
      name: member.name,
      member_id: member.member_id
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};