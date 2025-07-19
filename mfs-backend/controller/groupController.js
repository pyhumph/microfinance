import models from "../models/index.js";

export const getAllGroups = async (req, res) => {
  try {
    const groups = await models.group.findAll({
      where: { user_id: req.user.id },
      include: [
        {
          model: models.member,
          as: "members",
          attributes: ["id", "member_id", "name"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(
      groups.map((group) => ({
        id: group.id,
        group_number: group.group_number,
        name: group.name,
        description: group.description,
        memberCount: group.members ? group.members.length : 0,
        createdAt: group.createdAt,
        updatedAt: group.updatedAt,
      })),
    );
  } catch (error) {
    console.error("Error fetching groups:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getGroupById = async (req, res) => {
  try {
    const group = await models.group.findOne({
      where: { id: req.params.id, user_id: req.user.id },
      include: [
        {
          model: models.member,
          as: "members",
          attributes: ["id", "member_id", "name", "phone", "status"],
        },
      ],
    });

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    res.json({
      id: group.id,
      group_number: group.group_number,
      name: group.name,
      description: group.description,
      members: group.members || [],
      memberCount: group.members ? group.members.length : 0,
      createdAt: group.createdAt,
      updatedAt: group.updatedAt,
    });
  } catch (error) {
    console.error("Error fetching group:", error);
    res.status(500).json({ message: error.message });
  }
};

export const createGroup = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Group name is required",
      });
    }

    const group = await models.group.create({
      name,
      description,
      user_id: req.user.id,
    });

    res.status(201).json({
      id: group.id,
      group_number: group.group_number,
      name: group.name,
      description: group.description,
      createdAt: group.createdAt,
      updatedAt: group.updatedAt,
    });
  } catch (error) {
    console.error("Error creating group:", error);
    res.status(400).json({
      message: error.errors?.[0]?.message || "Failed to create group",
      details: error.errors,
    });
  }
};

export const updateGroup = async (req, res) => {
  try {
    const group = await models.group.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const { name, description } = req.body;

    await group.update({
      name,
      description,
    });

    res.json({
      id: group.id,
      group_number: group.group_number,
      name: group.name,
      description: group.description,
      createdAt: group.createdAt,
      updatedAt: group.updatedAt,
    });
  } catch (error) {
    console.error("Error updating group:", error);
    res.status(400).json({
      message: error.message || "Failed to update group",
      error: error.toString(),
    });
  }
};

export const deleteGroup = async (req, res) => {
  try {
    const group = await models.group.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // Check if group has members
    const memberCount = await models.member.count({
      where: { groupId: group.id },
    });

    if (memberCount > 0) {
      return res.status(400).json({
        message: `Cannot delete group. It has ${memberCount} member(s). Remove all members first.`,
      });
    }

    await group.destroy();
    res.json({ message: "Group deleted successfully" });
  } catch (error) {
    console.error("Error deleting group:", error);
    res.status(400).json({ message: error.message });
  }
}; 