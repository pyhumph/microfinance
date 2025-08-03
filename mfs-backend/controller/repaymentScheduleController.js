import db from "../models/index.js";

export const getAllRepaymentSchedules = async (req, res) => {
  try {
    const schedules = await db.repayment_schedule.findAll({
      where: { user_id: req.user.id },
      order: [["createdAt", "DESC"]],
    });
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRepaymentScheduleById = async (req, res) => {
  try {
    const schedule = await db.repayment_schedule.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });
    if (!schedule) return res.status(404).json({ message: "Schedule not found" });
    res.json(schedule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createRepaymentSchedule = async (req, res) => {
  try {
    const schedule = await db.repayment_schedule.create({ ...req.body, user_id: req.user.id });
    res.status(201).json(schedule);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateRepaymentSchedule = async (req, res) => {
  try {
    const schedule = await db.repayment_schedule.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!schedule) return res.status(404).json({ message: "Schedule not found" });
    await schedule.update(req.body);
    res.json(schedule);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteRepaymentSchedule = async (req, res) => {
  try {
    const schedule = await db.repayment_schedule.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!schedule) return res.status(404).json({ message: "Schedule not found" });
    await schedule.destroy();
    res.json({ message: "Schedule deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}; 