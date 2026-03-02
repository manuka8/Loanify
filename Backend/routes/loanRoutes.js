const express = require('express');
const {
    advancedApplyLoan,
    getMyLoans,
    getCategories,
    getLoanSchedule
} = require('../controllers/loanController');
const { getUserStats } = require('../controllers/statsController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/categories', getCategories);
router.get('/stats', protect, getUserStats);
router.post('/apply-advanced', protect, advancedApplyLoan);
router.get('/my-loans', protect, getMyLoans);
router.get('/:id/schedule', protect, getLoanSchedule);

module.exports = router;
