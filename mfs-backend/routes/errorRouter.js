import express from 'express';
import { logError, getErrorLogs } from '../controller/errorController.js';

const router = express.Router();

// Log frontend errors (no authentication required for error logging)
router.post('/log', logError);

// Get error logs (admin only - requires authentication)
router.get('/logs', getErrorLogs);

export default router; 