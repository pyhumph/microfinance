import express from 'express';
import {
  getAllMembers,
  searchGroups,
  createMember,
  updateMember,
  deleteMember
} from '../controller/member.js';

const router = express.Router();

router.get('/', getAllMembers);
router.get('/search-groups', searchGroups);
router.post('/', createMember);
router.put('/:id', updateMember);
router.delete('/:id', deleteMember);

export default router;