import express from 'express';
import { isAuthenticated } from '../middleware/userAuth.js';
import { paymentVerification, processPayment, sendAPIKey } from '../controllers/paymentController.js';

const router = express.Router();

router.post('/payment/process', isAuthenticated, processPayment);
router.get('/getKey', isAuthenticated, sendAPIKey);
router.post('/payment/verify', paymentVerification);

export default router;