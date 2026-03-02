const express = require('express');
const { uploadDocument, getUserDocuments } = require('../controllers/documentController');
const { protect } = require('../middlewares/authMiddleware');
const router = express.Router();

router.use(protect);

router.post('/upload', uploadDocument);
router.get('/my-documents', getUserDocuments);

module.exports = router;
