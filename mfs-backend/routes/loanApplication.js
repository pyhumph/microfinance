import express from 'express';
import {
  getAllLoans,
  getLoanById,
  createLoan,
  updateLoan,
  deleteLoan,
  getMemberDetails,
  createPaymentSchedule
} from '../controller/loanApplication.js';

const router = express.Router();

router.get('/', getAllLoans);
router.get('/:id', getLoanById);
router.post('/', createLoan);
router.put('/:id', updateLoan);
router.delete('/:id', deleteLoan);
router.get('/member/:memberId', getMemberDetails);
router.post('/:id/create-payment-schedule', createPaymentSchedule);


export default router;