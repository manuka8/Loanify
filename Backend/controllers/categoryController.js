const LoanCategory = require('../models/LoanCategory');
const LoanProduct = require('../models/LoanProduct');

// @desc    Get all categories with their products
// @route   GET /api/loans/categories
// @access  Public
exports.getCategories = async (req, res) => {
    try {
        const categories = await LoanCategory.findAll({
            include: [{ model: LoanProduct }]
        });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add new category (Admin)
// @route   POST /api/admin/categories
// @access  Private (Admin)
exports.addCategory = async (req, res) => {
    try {
        const category = await LoanCategory.create(req.body);
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add new product (Admin)
// @route   POST /api/admin/products
// @access  Private (Admin)
exports.addProduct = async (req, res) => {
    try {
        const product = await LoanProduct.create(req.body);
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
