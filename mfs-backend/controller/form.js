import db from "../models/index.js";
import { Op, Sequelize } from "sequelize";

export const getAllForms = async (req, res) => {
  try {
    console.log("Attempting to fetch forms...");
    const forms = await db.Form.findAll({
      order: [["date_issued", "DESC"]],
    });

    console.log(`Found ${forms.length} forms`); // Debug log
    res.json(
      forms.map((form) => ({
        id: form.id,
        form_number: form.form_number,
        full_name: form.full_name,
        phone_number: form.phone_number,
        address: form.address,
        gender: form.gender,
        issued_by: form.issued_by,
        date_issued: form.date_issued,
        status: form.status,
        form_price: form.form_price,
        reason: form.reason,
        createdAt: form.createdAt,
        updatedAt: form.updatedAt,
      })),
    );
  } catch (error) {
    console.error("Error fetching forms:", error); // Detailed error log
    res.status(500).json({ message: error.message });
  }
};

export const createForm = async (req, res) => {
  try {
    const {
      full_name,
      phone_number,
      address,
      gender,
      form_price,
      reason,
      issued_by,
      date_issued,
    } = req.body;
    const form = await db.Form.create({
      full_name,
      phone_number,
      address,
      gender,
      form_price,
      reason,
      issued_by: issued_by || "System",
      date_issued: date_issued || new Date().toISOString().split("T")[0],
    });
    res.status(201).json({
      id: form.id,
      form_number: form.form_number,
      full_name: form.full_name,
      phone_number: form.phone_number,
      address: form.address,
      gender: form.gender,
      issued_by: form.issued_by,
      date_issued: form.date_issued,
      status: form.status,
      form_price: form.form_price,
      reason: form.reason,
      createdAt: form.createdAt,
      updatedAt: form.updatedAt,
    });
  } catch (error) {
    res.status(400).json({
      message: error.errors?.[0]?.message || "Failed to create form",
      details: error.errors,
    });
  }
};

export const updateForm = async (req, res) => {
  try {
    const form = await db.Form.findByPk(req.params.id);
    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }
    // Prevent updating form_number
    const { form_number, ...updatableFields } = req.body;
    await form.update(updatableFields);
    res.json({
      id: form.id,
      form_number: form.form_number,
      full_name: form.full_name,
      phone_number: form.phone_number,
      address: form.address,
      gender: form.gender,
      issued_by: form.issued_by,
      date_issued: form.date_issued,
      status: form.status,
      form_price: form.form_price,
      reason: form.reason,
      createdAt: form.createdAt,
      updatedAt: form.updatedAt,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || "Failed to update form",
      error: error.toString(),
    });
  }
};

export const updateFormStatus = async (req, res) => {
  try {
    const form = await db.Form.findByPk(req.params.id);
    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }
    const { status, reason } = req.body;
    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }
    form.status = status;
    if (reason !== undefined) form.reason = reason;
    await form.save();
    res.json({
      id: form.id,
      form_number: form.form_number,
      full_name: form.full_name,
      phone_number: form.phone_number,
      address: form.address,
      gender: form.gender,
      issued_by: form.issued_by,
      date_issued: form.date_issued,
      status: form.status,
      form_price: form.form_price,
      reason: form.reason,
      createdAt: form.createdAt,
      updatedAt: form.updatedAt,
    });
  } catch (error) {
    res
      .status(400)
      .json({ message: error.message || "Failed to update form status" });
  }
};

export const deleteForm = async (req, res) => {
  try {
    const form = await db.Form.findByPk(req.params.id);
    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }
    await form.destroy();
    res.json({ message: "Form deleted successfully" });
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
          { name: { [Op.like]: `%${query}%` } },
        ],
      },
      limit: 10,
      attributes: ["member_id", "name"],
    });
    res.json(
      members.map((member) => ({
        id: member.member_id,
        name: member.name,
      })),
    );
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
      { status: "expired" },
      {
        where: {
          status: "issued",
          date_issued: { [Op.lte]: threeMonthsAgo },
        },
      },
    );
  } catch (error) {
    console.error("Error checking expired forms:", error);
  }
};

