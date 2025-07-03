import db from '../models/index.js';

export const getAllMembers = async (req, res) => {
  try {
    const members = await db.Member.findAll({
      include: [{
        model: db.Group,
        as: 'group',
        attributes: ['id', 'group_number', 'name']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json(members);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const searchGroups = async (req, res) => {
  try {
    const { query } = req.query;
    const groups = await db.Group.findAll({
      where: {
        [db.Sequelize.Op.or]: [
          { group_number: { [db.Sequelize.Op.like]: `%${query}%` } },
          { name: { [db.Sequelize.Op.like]: `%${query}%` } }
        ]
      },
      limit: 10
    });
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createMember = async (req, res) => {
  try {
    const memberData = {
      ...req.body,
      groupId: req.body.groupId || null
    };
    const member = await db.Member.create(memberData);
    res.status(201).json(member);
  } catch (error) {
    res.status(400).json({ 
      message: error.errors?.[0]?.message || 'Failed to create member',
      details: error.errors
    });
  }
};

export const updateMember = async (req, res) => {
  try {
    const member = await db.Member.findByPk(req.params.id);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    
    await member.update(req.body);
    res.json(member);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteMember = async (req, res) => {
  try {
    const member = await db.Member.findByPk(req.params.id);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    await member.destroy();
    res.json({ message: 'Member deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};