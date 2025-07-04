import express from 'express';
import { recordPayment } from '../controller/payment.js';

const router = express.Router();

router.post('/', recordPayment);

export default router;