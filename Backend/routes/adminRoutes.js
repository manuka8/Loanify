const express = require('express');
const {
    getAllLoans,
    getLoanDetails,
    updateLoanStatus,
    getCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    addProduct,
    updateProduct,
    deleteProduct,
    getAllUsers,
    getUserDetails,
    updateUserRole,
    deleteUser,
    sendCustomNotification
} = require('../controllers/adminController');
const { getAdminStats, getPortfolioStats } = require('../controllers/statsController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const router = express.Router();

router.use(protect);
router.use(authorize('admin', 'super_admin'));

// Stats & Analytics
router.get('/stats', getAdminStats);
router.get('/portfolio-stats', getPortfolioStats);

// Loan Management
router.get('/loans', getAllLoans);
router.get('/loans/:id', getLoanDetails);
router.put('/loans/:id/status', updateLoanStatus);

// Category & Product Management
router.get('/categories', getCategories);
router.post('/categories', addCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

router.post('/products', addProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// User Management
router.get('/users', getAllUsers);
router.post('/users/:id/notifications', sendCustomNotification);
router.get('/users/:id', getUserDetails);
router.put('/users/:id/role', authorize('super_admin'), updateUserRole);
router.delete('/users/:id', authorize('super_admin'), deleteUser);

module.exports = router;
