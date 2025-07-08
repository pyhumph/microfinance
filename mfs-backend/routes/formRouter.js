import express from "express";
import {
  getAllForms,
  createForm,
  updateForm,
  deleteForm,
  searchForms,
  updateFormStatus,
} from "../controller/formController.js";

const router = express.Router();

router.get("/", getAllForms);
router.post("/", createForm);
router.put("/:id", updateForm);
router.patch("/:id/status", updateFormStatus);
router.delete("/:id", deleteForm);
router.get("/search", searchForms);

export default router;

