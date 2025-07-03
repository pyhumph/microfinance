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
    const { member_id, loan_amount, reason, issued_by } = req.body;
    
    // Verify member exists
    const member = await db.Member.findOne({ where: { member_id } });
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    
    const form = await db.Form.create({
      member_id,
      loan_amount,
      reason,
      issued_by: issued_by || 'System',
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
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ 
        message: 'Form number must be unique',
        details: error.errors
      });
    }
    res.status(400).json({ 
      message: error.errors?.[0]?.message || 'Failed to create form',
      details: error.errors
    });
  }
};

export const updateForm = async (req, res) => {
  try {
    const form = await db.Form.findByPk(req.params.id);
    if (!form) {
      return res.status(404).json({ message: 'Form not found' });
    }

    // Prevent updating these fields
    const { form_number, member_id, ...updatableFields } = req.body;
    
    await form.update(updatableFields);
    
    // Reload with member association
    const updatedForm = await db.Form.findByPk(req.params.id, {
      include: [{
        model: db.Member,
        as: 'member',
        attributes: ['member_id', 'name']
      }]
    });

    res.json({
      id: updatedForm.id,
      formNumber: updatedForm.form_number,
      memberId: updatedForm.member_id,
      issuedTo: updatedForm.member?.name || 'Unknown',
      issuedBy: updatedForm.issued_by,
      dateIssued: updatedForm.date_issued,
      status: updatedForm.status,
      formPrice: updatedForm.form_price,
      loanAmount: updatedForm.loan_amount,
      reason: updatedForm.reason
    });
  } catch (error) {
    res.status(400).json({ 
      message: error.message || 'Failed to update form',
      error: error.toString()
    });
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