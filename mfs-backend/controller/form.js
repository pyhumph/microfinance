import db from '../models/index.js';
import { Op, Sequelize } from 'sequelize';

export const getAllForms = async (req, res) => {
  try {
    const forms = await db.Form.findAll({
      include: [{
        model: db.Member,
        as: 'member',
        attributes: ['member_id', 'name']
      }],
      order: [['date_issued', 'DESC']]
    });
    
    res.json(forms.map(form => ({
      id: form.id,
      formNumber: form.form_number,
      memberId: form.member_id,
      issuedTo: form.member?.name || 'Unknown',
      issuedBy: form.issued_by,
      dateIssued: form.date_issued,
      status: form.status,
      formPrice: form.form_price,
      loanAmount: form.loan_amount,
      reason: form.reason,
      filePath: form.file_path,
      createdAt: form.createdAt,
      updatedAt: form.updatedAt
    })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createForm = async (req, res) => {
    try {
      console.log('Available models:', Object.keys(db));
      
      if (!db.Member || typeof db.Member.findOne !== 'function') {
        throw new Error('Member model is not properly initialized');
      }
  
      const { member_id, loan_amount, reason } = req.body;
      
      // Verify member exists
      const member = await db.Member.findOne({ 
        where: { member_id },
        attributes: ['member_id', 'name']
      });
      
      if (!member) {
        return res.status(404).json({ message: 'Member not found' });
      }
      
      const form = await db.Form.create({
        member_id,
        loan_amount,
        reason,
        issued_by: req.user?.username || 'System',
        date_issued: new Date().toISOString().split('T')[0]
      });
      
      res.status(201).json({
        id: form.id,
        formNumber: form.form_number,
        memberId: form.member_id,
        issuedTo: member.name,
        issuedBy: form.issued_by,
        dateIssued: form.date_issued,
        status: form.status,
        formPrice: form.form_price,
        loanAmount: form.loan_amount,
        reason: form.reason
      });
    } catch (error) {
      console.error('Error creating form:', error);
      res.status(500).json({ 
        message: error.message || 'Failed to create form',
        error: error.toString()
      });
    }
  };

export const updateForm = async (req, res) => {
  try {
    const form = await db.Form.findByPk(req.params.id);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }
    
    // Prevent editing expired forms
    if (form.status === 'expired') {
      return res.status(400).json({ message: 'Cannot edit an expired form' });
    }
    
    // Only allow updating certain fields
    const { status, reason } = req.body;
    const updates = {};
    
    if (status && ['issued', 'returned'].includes(status)) {
      updates.status = status;
    }
    
    if (reason) {
      updates.reason = reason;
    }
    
    await form.update(updates);
    res.json(form);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteForm = async (req, res) => {
  try {
    const form = await db.Form.findByPk(req.params.id);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }
    
    await form.destroy();
    res.json({ message: 'Form deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const searchMembers = async (req, res) => {
  try {
    const { query } = req.query;
    const members = await db.Member.findAll({
      where: {
        [Op.or]: [
          { member_id: { [Op.like]: `%${query}%` } },
          { name: { [Op.like]: `%${query}%` } }
        ]
      },
      limit: 10,
      attributes: ['member_id', 'name']
    });
    
    res.json(members.map(member => ({
      id: member.member_id,
      name: member.name
    })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Function to check and expire forms (to be called periodically)
export const checkExpiredForms = async () => {
  try {
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    
    await db.Form.update(
      { status: 'expired' },
      {
        where: {
          status: 'issued',
          date_issued: { [Op.lte]: threeMonthsAgo }
        }
      }
    );
  } catch (error) {
    console.error('Error checking expired forms:', error);
  }
};