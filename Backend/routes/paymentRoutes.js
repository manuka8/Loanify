const express = require('express');
const { makePayment, getPaymentHistory } = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');
const router = express.Router();

router.post('/', protect, makePayment);
router.get('/history/:loan_id', protect, getPaymentHistory);

module.exports = router;
