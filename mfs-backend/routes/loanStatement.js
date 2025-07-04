import express from 'express';
import { 
  getAllLoanStatements, 
  getLoanStatementDetail 
} from '../controller/loanStatement.js';

const router = express.Router();

router.get('/', getAllLoanStatements);
router.get('/:loanNumber', getLoanStatementDetail);

export default router;








