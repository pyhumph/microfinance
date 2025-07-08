import express from 'express';
import {
  getAllForms,
  createForm,
  updateForm,
  deleteForm,
  searchMembers,
  updateFormStatus
} from '../controller/form.js';

const router = express.Router();

router.get('/', getAllForms);
router.post('/', createForm);
router.put('/:id', updateForm);
router.patch('/:id/status', updateFormStatus);
router.delete('/:id', deleteForm);
router.get('/search-members', searchMembers);

export default router;