import models from "../models/index.js";
import { Op } from "sequelize";
import { DateTime } from "luxon";
const Loan = models.loan;
const RepaymentSchedule = models.repayment_schedule;

export const getAllMembers = async (req, res) => {
  try {
    const members = await models.member.findAll({
      where: { user_id: req.user.id },
      include: [
        {
          model: models.group,
          as: "group",
          attributes: ["id", "group_number", "name"],
        },
      ],
      order: [["registrationDate", "DESC"]],
    });

    res.json(
      members.map((member) => ({
        id: member.id,
        member_id: member.member_id,
        name: member.name,
        gender: member.gender,
        dob: member.dob,
        phone: member.phone,
        address: member.address,
        status: member.status,
        registrationDate: member.registrationDate,
        groupId: member.groupId,
        group: member.group ? {
          id: member.group.id,
          group_number: member.group.group_number,
          name: member.group.name,
        } : null,
        createdAt: member.createdAt,
        updatedAt: member.updatedAt,
      })),
    );
  } catch (error) {
    console.error("Error fetching members:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getMemberById = async (req, res) => {
  try {
    const member = await models.member.findOne({
      where: { 
        id: req.params.id,
        user_id: req.user.id 
      },
      include: [
        {
          model: models.group,
          as: "group",
          attributes: ["id", "group_number", "name"],
        },
      ],
    });

    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    res.json({
      id: member.id,
      member_id: member.member_id,
      name: member.name,
      gender: member.gender,
      dob: member.dob,
      phone: member.phone,
      address: member.address,
      status: member.status,
      registrationDate: member.registrationDate,
      groupId: member.groupId,
      group: member.group ? {
        id: member.group.id,
        group_number: member.group.group_number,
        name: member.group.name,
      } : null,
      createdAt: member.createdAt,
      updatedAt: member.updatedAt,
    });
  } catch (error) {
    console.error("Error fetching member:", error);
    res.status(500).json({ message: error.message });
  }
};

export const createMember = async (req, res) => {
  try {
    const {
      member_id,
      name,
      gender,
      dob,
      phone,
      address,
      status,
      registrationDate,
      groupId,
    } = req.body;

    // Validate required fields
    if (!name || !gender || !dob || !phone || !address) {
      return res.status(400).json({
        message: "Name, gender, date of birth, phone, and address are required",
      });
    }

    // Validate gender
    if (!["male", "female"].includes(gender)) {
      return res.status(400).json({
        message: "Gender must be either 'male' or 'female'",
      });
    }

    // Validate status if provided
    if (status && !["active", "inactive"].includes(status)) {
      return res.status(400).json({
        message: "Status must be either 'active' or 'inactive'",
      });
    }

    // Check if group exists if groupId is provided
    if (groupId) {
      const group = await models.group.findOne({
        where: { 
          id: groupId,
          user_id: req.user.id 
        }
      });
      if (!group) {
        return res.status(400).json({ message: "Group not found" });
      }
    }

    const member = await models.member.create({
      member_id,
      name,
      gender,
      dob,
      phone,
      address,
      status: status || "active",
      registrationDate: registrationDate || DateTime.utc().setZone("Africa/Nairobi").toISODate(),
      groupId,
      user_id: req.user.id,
    });

    // Fetch the created member with group information
    const createdMember = await models.member.findOne({
      where: { 
        id: member.id,
        user_id: req.user.id 
      },
      include: [
        {
          model: models.group,
          as: "group",
          attributes: ["id", "group_number", "name"],
        },
      ],
    });

    res.status(201).json({
      id: createdMember.id,
      member_id: createdMember.member_id,
      name: createdMember.name,
      gender: createdMember.gender,
      dob: createdMember.dob,
      phone: createdMember.phone,
      address: createdMember.address,
      status: createdMember.status,
      registrationDate: createdMember.registrationDate,
      groupId: createdMember.groupId,
      group: createdMember.group ? {
        id: createdMember.group.id,
        group_number: createdMember.group.group_number,
        name: createdMember.group.name,
      } : null,
      createdAt: createdMember.createdAt,
      updatedAt: createdMember.updatedAt,
    });
  } catch (error) {
    console.error("Error creating member:", error);
    res.status(400).json({
      message: error.errors?.[0]?.message || "Failed to create member",
      details: error.errors,
    });
  }
};

export const updateMember = async (req, res) => {
  try {
    const member = await models.member.findOne({
      where: { 
        id: req.params.id,
        user_id: req.user.id 
      }
    });
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    const {
      name,
      gender,
      dob,
      phone,
      address,
      status,
      registrationDate,
      groupId,
    } = req.body;

    // Validate gender if provided
    if (gender && !["male", "female"].includes(gender)) {
      return res.status(400).json({
        message: "Gender must be either 'male' or 'female'",
      });
    }

    // Validate status if provided
    if (status && !["active", "inactive"].includes(status)) {
      return res.status(400).json({
        message: "Status must be either 'active' or 'inactive'",
      });
    }

    // Check if group exists if groupId is provided
    if (groupId) {
      const group = await models.group.findOne({
        where: { 
          id: groupId,
          user_id: req.user.id 
        }
      });
      if (!group) {
        return res.status(400).json({ message: "Group not found" });
      }
    }

    await member.update({
      name,
      gender,
      dob,
      phone,
      address,
      status,
      registrationDate,
      groupId,
    });

    // Fetch the updated member with group information
    const updatedMember = await models.member.findOne({
      where: { 
        id: member.id,
        user_id: req.user.id 
      },
      include: [
        {
          model: models.group,
          as: "group",
          attributes: ["id", "group_number", "name"],
        },
      ],
    });

    res.json({
      id: updatedMember.id,
      member_id: updatedMember.member_id,
      name: updatedMember.name,
      gender: updatedMember.gender,
      dob: updatedMember.dob,
      phone: updatedMember.phone,
      address: updatedMember.address,
      status: updatedMember.status,
      registrationDate: updatedMember.registrationDate,
      groupId: updatedMember.groupId,
      group: updatedMember.group ? {
        id: updatedMember.group.id,
        group_number: updatedMember.group.group_number,
        name: updatedMember.group.name,
      } : null,
      createdAt: updatedMember.createdAt,
      updatedAt: updatedMember.updatedAt,
    });
  } catch (error) {
    console.error("Error updating member:", error);
    res.status(400).json({
      message: error.message || "Failed to update member",
      error: error.toString(),
    });
  }
};

export const deleteMember = async (req, res) => {
  try {
    const member = await models.member.findOne({
      where: { 
        id: req.params.id,
        user_id: req.user.id 
      }
    });
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    await member.destroy();
    res.json({ message: "Member deleted successfully" });
  } catch (error) {
    console.error("Error deleting member:", error);
    res.status(400).json({ message: error.message });
  }
};

export const searchMembers = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ message: "Search query is required" });
    }

    if (query.length < 6) {
      return res.status(400).json({ message: "Search query must be at least 6 characters long" });
    }

    const whereClause = {
      user_id: req.user.id,
      [Op.or]: [
        { member_id: { [Op.like]: `%${query}%` } },
        { name: { [Op.like]: `%${query}%` } },
        { phone: { [Op.like]: `%${query}%` } },
        { address: { [Op.like]: `%${query}%` } },
      ],
    };

    const members = await models.member.findAll({
      where: whereClause,
      include: [
        {
          model: models.group,
          as: "group",
          attributes: ["id", "group_number", "name"],
        },
      ],
      order: [["registrationDate", "DESC"]],
    });

    res.json(
      members.map((member) => ({
        id: member.id,
        member_id: member.member_id,
        name: member.name,
        gender: member.gender,
        dob: member.dob,
        phone: member.phone,
        address: member.address,
        status: member.status,
        registrationDate: member.registrationDate,
        groupId: member.groupId,
        group: member.group ? {
          id: member.group.id,
          group_number: member.group.group_number,
          name: member.group.name,
        } : null,
        createdAt: member.createdAt,
        updatedAt: member.updatedAt,
      })),
    );
  } catch (error) {
    console.error("Error searching members:", error);
    res.status(500).json({ message: error.message });
  }
};

export const addMemberToGroup = async (req, res) => {
  try {
    const { memberId, groupId } = req.body;

    if (!memberId || !groupId) {
      return res.status(400).json({
        message: "Member ID and Group ID are required",
      });
    }

    const member = await models.member.findOne({
      where: { 
        id: memberId,
        user_id: req.user.id 
      }
    });
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    const group = await models.group.findOne({
      where: { 
        id: groupId,
        user_id: req.user.id 
      }
    });
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    await member.update({ groupId });

    // Fetch the updated member with group information
    const updatedMember = await models.member.findOne({
      where: { 
        id: memberId,
        user_id: req.user.id 
      },
      include: [
        {
          model: models.group,
          as: "group",
          attributes: ["id", "group_number", "name"],
        },
      ],
    });

    res.json({
      id: updatedMember.id,
      member_id: updatedMember.member_id,
      name: updatedMember.name,
      gender: updatedMember.gender,
      dob: updatedMember.dob,
      phone: updatedMember.phone,
      address: updatedMember.address,
      status: updatedMember.status,
      registrationDate: updatedMember.registrationDate,
      groupId: updatedMember.groupId,
      group: updatedMember.group ? {
        id: updatedMember.group.id,
        group_number: updatedMember.group.group_number,
        name: updatedMember.group.name,
      } : null,
      createdAt: updatedMember.createdAt,
      updatedAt: updatedMember.updatedAt,
    });
  } catch (error) {
    console.error("Error adding member to group:", error);
    res.status(400).json({
      message: error.message || "Failed to add member to group",
    });
  }
};

export const removeMemberFromGroup = async (req, res) => {
  try {
    const { memberId } = req.params;

    const member = await models.member.findOne({
      where: { 
        id: memberId,
        user_id: req.user.id 
      }
    });
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    await member.update({ groupId: null });

    // Fetch the updated member with group information
    const updatedMember = await models.member.findOne({
      where: { 
        id: memberId,
        user_id: req.user.id 
      },
      include: [
        {
          model: models.group,
          as: "group",
          attributes: ["id", "group_number", "name"],
        },
      ],
    });

    res.json({
      id: updatedMember.id,
      member_id: updatedMember.member_id,
      name: updatedMember.name,
      gender: updatedMember.gender,
      dob: updatedMember.dob,
      phone: updatedMember.phone,
      address: updatedMember.address,
      status: updatedMember.status,
      registrationDate: updatedMember.registrationDate,
      groupId: updatedMember.groupId,
      group: updatedMember.group ? {
        id: updatedMember.group.id,
        group_number: updatedMember.group.group_number,
        name: updatedMember.group.name,
      } : null,
      createdAt: updatedMember.createdAt,
      updatedAt: updatedMember.updatedAt,
    });
  } catch (error) {
    console.error("Error removing member from group:", error);
    res.status(400).json({
      message: error.message || "Failed to remove member from group",
    });
  }
};

// Get active loan for a member
export const getActiveLoanForMember = async (req, res) => {
  try {
    const { memberId } = req.params;
    const loan = await Loan.findOne({
      where: { 
        member_id: memberId, 
        status: 'active',
        user_id: req.user.id 
      },
      include: [
        {
          model: RepaymentSchedule,
          as: 'repayment_schedules',
          order: [["week_no", "ASC"]],
        },
      ],
    });
    if (!loan) {
      return res.status(404).json({ message: 'No active loan for this member' });
    }
    // Convert decimal fields to numbers for frontend compatibility
    const loanObj = loan.toJSON();
    loanObj.principal_amount = parseFloat(loanObj.principal_amount);
    loanObj.interest_rate = parseFloat(loanObj.interest_rate);
    loanObj.total_repayment = parseFloat(loanObj.total_repayment);
    loanObj.processing_fee = parseFloat(loanObj.processing_fee);
    if (loanObj.tol !== undefined && loanObj.tol !== null) {
      loanObj.tol = parseFloat(loanObj.tol);
    }
    if (loanObj.repayment_schedules && Array.isArray(loanObj.repayment_schedules)) {
      loanObj.repayment_schedules = loanObj.repayment_schedules.map(s => ({
        ...s,
        weekly_due: s.weekly_due !== undefined ? parseFloat(s.weekly_due) : undefined,
        amount_paid: s.amount_paid !== undefined ? parseFloat(s.amount_paid) : undefined,
        remaining_balance: s.remaining_balance !== undefined ? parseFloat(s.remaining_balance) : undefined,
        total_amount: s.total_amount !== undefined ? parseFloat(s.total_amount) : undefined,
        paid_amount: s.paid_amount !== undefined ? parseFloat(s.paid_amount) : undefined,
      }));
    }
    res.json(loanObj);
  } catch (error) {
    console.error('Error fetching active loan:', error);
    res.status(500).json({ message: error.message });
  }
}; 