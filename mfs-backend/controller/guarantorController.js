import db from "../models/index.js";

export const getAllGuarantors = async (req, res) => {
  try {
    const guarantors = await db.guarantor.findAll({
      where: { user_id: req.user.id },
      order: [["createdAt", "DESC"]],
    });
    res.json(guarantors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getGuarantorById = async (req, res) => {
  try {
    const guarantor = await db.guarantor.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });
    if (!guarantor) return res.status(404).json({ message: "Guarantor not found" });
    res.json(guarantor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createGuarantor = async (req, res) => {
  try {
    const guarantor = await db.guarantor.create({ ...req.body, user_id: req.user.id });
    res.status(201).json(guarantor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateGuarantor = async (req, res) => {
  try {
    const guarantor = await db.guarantor.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!guarantor) return res.status(404).json({ message: "Guarantor not found" });
    await guarantor.update(req.body);
    res.json(guarantor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteGuarantor = async (req, res) => {
  try {
    const guarantor = await db.guarantor.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!guarantor) return res.status(404).json({ message: "Guarantor not found" });
    await guarantor.destroy();
    res.json({ message: "Guarantor deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}; 