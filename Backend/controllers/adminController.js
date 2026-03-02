const LoanCategory = require('../models/LoanCategory');
const LoanProduct = require('../models/LoanProduct');
const User = require('../models/User');
const Loan = require('../models/Loan');
const Document = require('../models/Document');
const RepaymentSchedule = require('../models/RepaymentSchedule');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const UserActivity = require('../models/UserActivity');
const { generateSchedule } = require('../utils/amortizationHelper');

// @desc    Get all loans (Admin)
// @route   GET /api/admin/loans
// @access  Private (Admin)
exports.getAllLoans = async (req, res) => {
    try {
        const loans = await Loan.findAll({
            include: [
                { model: User, attributes: ['id', 'full_name', 'email'] },
                { model: LoanProduct, include: [LoanCategory] }
            ]
        });
        res.json(loans);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single loan details (Admin)
// @route   GET /api/admin/loans/:id
// @access  Private (Admin)
exports.getLoanDetails = async (req, res) => {
    try {
        const loan = await Loan.findByPk(req.params.id, {
            include: [
                {
                    model: User,
                    attributes: ['id', 'full_name', 'email', 'kyc_status', 'credit_score', 'created_at']
                },
                {
                    model: LoanProduct,
                    include: [LoanCategory]
                },
                {
                    model: RepaymentSchedule,
                    separate: true,
                    order: [['installment_no', 'ASC']]
                },
                { model: Document }
            ]
        });

        if (!loan) return res.status(404).json({ message: 'Loan not found' });
        res.json(loan);
    } catch (error) {
        console.error('getLoanDetails error:', error.message);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Approve/Reject loan
// @route   PUT /api/admin/loans/:id/status
// @access  Private (Admin)
exports.updateLoanStatus = async (req, res) => {
    const { status } = req.body;
    const { id } = req.params;

    try {
        const loan = await Loan.findByPk(id, { include: [LoanProduct] });

        if (!loan) {
            return res.status(404).json({ message: 'Loan not found' });
        }

        loan.status = status;

        if (status === 'approved') {
            loan.start_date = new Date();

            // Generate repayment schedule
            const scheduleData = generateSchedule(
                parseFloat(loan.amount),
                parseFloat(loan.interest_rate),
                loan.LoanProduct.duration_months,
                loan.LoanProduct.interest_type
            );

            // Save schedule rows
            await RepaymentSchedule.bulkCreate(
                scheduleData.map(s => ({ ...s, loan_id: loan.id }))
            );

            // Update total payable
            loan.total_payable = scheduleData.reduce((acc, curr) => acc + curr.total_amount, 0);
        }

        await loan.save();
        res.json(loan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Category Management ---

// @desc    Get all categories
// @route   GET /api/admin/categories
exports.getCategories = async (req, res) => {
    try {
        const categories = await LoanCategory.findAll({ include: [LoanProduct] });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add new category
exports.addCategory = async (req, res) => {
    try {
        const category = await LoanCategory.create(req.body);
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update category
exports.updateCategory = async (req, res) => {
    try {
        const category = await LoanCategory.findByPk(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found' });
        await category.update(req.body);
        res.json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete category
exports.deleteCategory = async (req, res) => {
    try {
        const category = await LoanCategory.findByPk(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found' });
        await category.destroy();
        res.json({ message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Product Management ---

// @desc    Add new product
exports.addProduct = async (req, res) => {
    try {
        const product = await LoanProduct.create(req.body);
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update product
exports.updateProduct = async (req, res) => {
    try {
        const product = await LoanProduct.findByPk(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        await product.update(req.body);
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete product
exports.deleteProduct = async (req, res) => {
    try {
        const product = await LoanProduct.findByPk(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        await product.destroy();
        res.json({ message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res) => {
    const { status } = req.query;
    try {
        let whereClause = {};
        let includeClause = [];

        if (status === 'overdue') {
            includeClause.push({
                model: Loan,
                required: true,
                include: [{
                    model: RepaymentSchedule,
                    where: { status: 'overdue' },
                    required: true
                }]
            });
        }

        const users = await User.findAll({
            attributes: ['id', 'full_name', 'email', 'role', 'created_at'],
            where: whereClause,
            include: includeClause
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Super Admin)
exports.updateUserRole = async (req, res) => {
    const { role } = req.body;
    const { id } = req.params;

    try {
        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.role = role;
        await user.save();
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Super Admin)
exports.deleteUser = async (req, res) => {
    const { id } = req.params;

    try {
        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        await user.destroy();
        res.json({ message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get detailed user profile (Admin)
// @route   GET /api/admin/users/:id
// @access  Private (Admin)
exports.getUserDetails = async (req, res) => {
    const { id } = req.params;

    try {
        const user = await User.findByPk(id, {
            include: [
                {
                    model: Loan,
                    include: [
                        { model: LoanProduct },
                        { model: RepaymentSchedule },
                        { model: Payment }
                    ]
                },
                { model: Document },
                { model: UserActivity, limit: 20, order: [['created_at', 'DESC']] }
            ]
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Send custom notification to user
// @route   POST /api/admin/notifications
// @access  Private (Admin)
exports.sendCustomNotification = async (req, res) => {
    const { user_id, message } = req.body;

    try {
        const notification = await Notification.create({
            user_id,
            message,
            type: 'manual'
        });

        res.status(201).json(notification);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
