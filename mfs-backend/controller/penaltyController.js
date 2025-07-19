import db from "../models/index.js";

export const getAllPenalties = async (req, res) => {
  try {
    const penalties = await db.penalty.findAll({
      where: { user_id: req.user.id },
      order: [["createdAt", "DESC"]],
    });
    res.json(penalties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPenaltyById = async (req, res) => {
  try {
    const penalty = await db.penalty.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });
    if (!penalty) return res.status(404).json({ message: "Penalty not found" });
    res.json(penalty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPenalty = async (req, res) => {
  try {
    const penalty = await db.penalty.create({ ...req.body, user_id: req.user.id });
    res.status(201).json(penalty);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updatePenalty = async (req, res) => {
  try {
    const penalty = await db.penalty.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!penalty) return res.status(404).json({ message: "Penalty not found" });
    await penalty.update(req.body);
    res.json(penalty);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deletePenalty = async (req, res) => {
  try {
    const penalty = await db.penalty.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!penalty) return res.status(404).json({ message: "Penalty not found" });
    await penalty.destroy();
    res.json({ message: "Penalty deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}; 