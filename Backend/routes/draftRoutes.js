const express = require('express');
const router = express.Router();
const { saveDraft, getDraft, deleteDraft } = require('../controllers/draftController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.post('/', saveDraft);
router.get('/', getDraft);
router.delete('/', deleteDraft);

module.exports = router;
