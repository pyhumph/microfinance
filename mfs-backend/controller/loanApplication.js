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
    // Validate required fields
    if (!req.body.member_id || !req.body.principal_amount || !req.body.repayment_start_date || !req.body.member_name) {
      return res.status(400).json({ 
        message: 'Missing required fields',
        required: ['member_id', 'principal_amount', 'repayment_start_date', 'member_name']
      });
    }

    // Calculate values
    const principal = parseFloat(req.body.principal_amount);
    const processingFee = principal * 0.07;
    const expectedPayment = principal * 1.175;
    const weeklyPayment = expectedPayment / 20;

    // Generate loan number
    const lastLoan = await db.Loan.findOne({ 
      order: [['createdAt', 'DESC']],
      attributes: ['loan_number']
    });
    
    const nextNumber = lastLoan ? 
      parseInt(lastLoan.loan_number.replace('LN', '')) + 1 : 1;
    const loanNumber = `LN${nextNumber.toString().padStart(5, '0')}`;

    // Create transaction
    const result = await db.sequelize.transaction(async (t) => {
      // Create loan
      const loan = await db.Loan.create({
        loan_number: loanNumber,
        member_id: req.body.member_id,
        member_name: req.body.member_name,
        principal_amount: principal,
        processing_fee: processingFee,
        interest_rate: 17.5,
        expected_payment: expectedPayment,
        disbursed_date: new Date().toISOString().split('T')[0],
        repayment_start_date: req.body.repayment_start_date,
        duration_weeks: 20,
        status: 'pending',
        issued_by: req.user?.username || 'System',
        reason: req.body.reason
      }, { transaction: t });

      // Create payment schedule
      const paymentRecords = [];
      const startDate = new Date(req.body.repayment_start_date);

      for (let i = 0; i < loan.duration_weeks; i++) {
        const dueDate = new Date(startDate);
        dueDate.setDate(startDate.getDate() + (7 * (i + 1)));
        
        paymentRecords.push({
          loan_id: loan.id,
          week_number: i + 1,
          due_date: dueDate,
          amount_due: weeklyPayment,
          status: 'pending',
          payment_id: `PAY-${Date.now()}-${i}` 
        });
      }

      // First delete any existing records
      await db.PaymentRecord.destroy({
        where: { loan_id: loan.id },
        transaction: t
      });

      await db.PaymentRecord.bulkCreate(paymentRecords, { transaction: t });

      return loan;
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Loan creation error:', error);
    res.status(500).json({ 
      message: 'Failed to create loan',
      error: error.message,
      details: error.errors?.map(e => e.message) || []
    });
  }
};

  export const createPaymentSchedule = async (req, res) => {
    try {
      const loan = await db.Loan.findByPk(req.params.id);
      if (!loan) {
        return res.status(404).json({ message: 'Loan not found' });
      }
  
      // Delete existing payment records if any
      await db.PaymentRecord.destroy({ where: { loan_id: loan.id } });
  
      // Create new payment schedule
      const weeklyPayment = loan.expected_payment / loan.duration_weeks;
      const paymentRecords = [];
      const startDate = new Date(loan.repayment_start_date);
  
      for (let i = 0; i < loan.duration_weeks; i++) {
        const dueDate = new Date(startDate);
        dueDate.setDate(startDate.getDate() + (7 * (i + 1)));
        
        paymentRecords.push({
          loan_id: loan.id,
          week_number: i + 1,
          due_date: dueDate,
          amount_due: weeklyPayment,
          status: 'pending'
        });
      }
  
      await db.PaymentRecord.bulkCreate(paymentRecords);
      res.json({ success: true, message: `Created ${paymentRecords.length} payment records` });
    } catch (error) {
      res.status(500).json({ 
        message: 'Failed to create payment schedule',
        error: error.message 
      });
    }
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