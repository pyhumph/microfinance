import models from "../models/index.js";
import { Op } from "sequelize";
import { DateTime } from "luxon";

export const getAllForms = async (req, res) => {
  try {
    const forms = await models.form.findAll({
      where: { user_id: req.user.id },
      order: [["date_issued", "DESC"]],
    });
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
        approved_by: form.approved_by,
        approved_date: form.approved_date,
        returned_date: form.returned_date,
        expired_date: form.expired_date,
        status_date: form.status_date,
        createdAt: form.createdAt,
        updatedAt: form.updatedAt,
      })),
    );
  } catch (error) {
    console.error("Error fetching forms:", error);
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
      status,
    } = req.body;

    // Retry logic for handling duplicate form numbers
    let retries = 0;
    const maxRetries = 3;
    let form;

    while (retries < maxRetries) {
      try {
        form = await models.form.create({
          full_name,
          phone_number,
          address,
          gender,
          form_price,
          reason,
          status: status || "issued",
          issued_by: issued_by || "System",
          date_issued: date_issued || DateTime.utc().setZone("Africa/Nairobi").toISODate(),
          user_id: req.user.id,
        });
        break; // Success, exit the retry loop
      } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError' && 
            error.errors?.[0]?.path === 'form_number' && 
            retries < maxRetries - 1) {
          // If it's a duplicate form_number error, retry
          retries++;
          console.log(`Form number conflict, retrying... (attempt ${retries})`);
          // Small delay to avoid immediate retry
          await new Promise(resolve => setTimeout(resolve, 100));
          continue;
        }
        throw error; // Re-throw if it's not a duplicate form_number error or max retries reached
      }
    }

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
      approved_by: form.approved_by,
      approved_date: form.approved_date,
      returned_date: form.returned_date,
      expired_date: form.expired_date,
      status_date: form.status_date,
      createdAt: form.createdAt,
      updatedAt: form.updatedAt,
    });
  } catch (error) {
    console.error("Error creating form:", error);
    res.status(400).json({
      message: error.errors?.[0]?.message || "Failed to create form",
      details: error.errors,
    });
  }
};

export const updateForm = async (req, res) => {
  try {
    const form = await models.form.findOne({ where: { id: req.params.id, user_id: req.user.id } });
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
      approved_by: form.approved_by,
      approved_date: form.approved_date,
      returned_date: form.returned_date,
      expired_date: form.expired_date,
      status_date: form.status_date,
      createdAt: form.createdAt,
      updatedAt: form.updatedAt,
    });
  } catch (error) {
    console.error("Error updating form:", error);
    res.status(400).json({
      message: error.message || "Failed to update form",
      error: error.toString(),
    });
  }
};

export const updateFormStatus = async (req, res) => {
  try {
    const form = await models.form.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }
    const { 
      status, 
      reason, 
      approved_by, 
      approved_date, 
      returned_date, 
      expired_date 
    } = req.body;
    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }
    // Validate status transitions
    if (status === "approved" || status === "rejected") {
      if (form.status !== "returned" && form.status !== "expired") {
        return res.status(400).json({ 
          message: "Only returned or expired forms can be approved or rejected" 
        });
      }
    }
    // Update status and related fields
    form.status = status;
    if (reason !== undefined) form.reason = reason;
    if (approved_by !== undefined) form.approved_by = approved_by;
    if (approved_date !== undefined) form.approved_date = approved_date;
    if (returned_date !== undefined) form.returned_date = returned_date;
    if (expired_date !== undefined) form.expired_date = expired_date;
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
      approved_by: form.approved_by,
      approved_date: form.approved_date,
      returned_date: form.returned_date,
      expired_date: form.expired_date,
      status_date: form.status_date,
      createdAt: form.createdAt,
      updatedAt: form.updatedAt,
    });
  } catch (error) {
    console.error("Error updating form status:", error);
    res
      .status(400)
      .json({ message: error.message || "Failed to update form status" });
  }
};

export const deleteForm = async (req, res) => {
  try {
    const form = await models.form.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }
    await form.destroy();
    res.json({ message: "Form deleted successfully" });
  } catch (error) {
    console.error("Error deleting form:", error);
    res.status(400).json({ message: error.message });
  }
};

export const searchForms = async (req, res) => {
  try {
    const { query, status } = req.query;
    const whereClause = { user_id: req.user.id };
    if (query) {
      whereClause[Op.or] = [
        { form_number: { [Op.like]: `%${query}%` } },
        { full_name: { [Op.like]: `%${query}%` } },
        { phone_number: { [Op.like]: `%${query}%` } },
        { address: { [Op.like]: `%${query}%` } },
      ];
    }
    if (status) {
      whereClause.status = status;
    }
    const forms = await models.form.findAll({
      where: whereClause,
      order: [["date_issued", "DESC"]],
    });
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
        approved_by: form.approved_by,
        approved_date: form.approved_date,
        returned_date: form.returned_date,
        expired_date: form.expired_date,
        status_date: form.status_date,
        createdAt: form.createdAt,
        updatedAt: form.updatedAt,
      })),
    );
  } catch (error) {
    console.error("Error searching forms:", error);
    res.status(500).json({ message: error.message });
  }
};
