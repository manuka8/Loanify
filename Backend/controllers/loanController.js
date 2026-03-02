const Loan = require('../models/Loan');
const LoanCategory = require('../models/LoanCategory');
const LoanProduct = require('../models/LoanProduct');
const RepaymentSchedule = require('../models/RepaymentSchedule');
const Document = require('../models/Document');
const { assessEligibility } = require('../utils/scoringService');
const { calculateDynamicRate } = require('../utils/interestService');

// @desc    Apply for a new loan with full data (Professional Flow)
// @route   POST /api/loans/apply-advanced
// @access  Private (Customer)
exports.advancedApplyLoan = async (req, res) => {
    const {
        loan_product_id,
        amount,
        purpose,
        collateral_info,
        monthly_income,
        employment_status,
        documents // Array of { type, file_name, file_url }
    } = req.body;

    try {
        const product = await LoanProduct.findByPk(loan_product_id, { include: [LoanCategory] });
        const user = req.user;

        if (!product) {
            return res.status(404).json({ message: 'Loan product not found' });
        }

        // Parse inputs to ensure they are numbers
        const numAmount = parseFloat(amount);
        const numIncome = parseFloat(monthly_income);

        if (isNaN(numAmount) || isNaN(numIncome)) {
            return res.status(400).json({ message: 'Invalid amount or income format' });
        }

        // Assess eligibility
        const scoring = assessEligibility(numIncome, numAmount, user.credit_score || 600, product.duration_months);

        // Calculate dynamic interest rate
        const dynamicRate = calculateDynamicRate(product.interest_rate, numAmount, product.duration_months);

        const loan = await Loan.create({
            user_id: user.id,
            loan_product_id,
            amount: numAmount,
            interest_rate: dynamicRate,
            total_payable: 0,
            status: 'pending',
            purpose,
            collateral_info,
            origination_fee: (numAmount * (product.processing_fee_percent / 100))
        });

        // Handle documents if provided
        if (Array.isArray(documents)) {
            const docRecords = documents.map(doc => ({
                user_id: user.id,
                loan_id: loan.id,
                type: doc.type,
                file_name: doc.file_name,
                file_url: doc.file_url,
                status: 'pending'
            }));
            await Document.bulkCreate(docRecords);
        }

        res.status(201).json({
            loan,
            scoring,
            message: scoring.decision === 'rejected'
                ? 'Application flagged for review due to risk factors.'
                : 'Application submitted successfully for processing.'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user loans
// @route   GET /api/loans/my-loans
// @access  Private (Customer)
exports.getMyLoans = async (req, res) => {
    try {
        const loans = await Loan.findAll({
            where: { user_id: req.user.id },
            include: [{ model: LoanProduct, include: [LoanCategory] }]
        });
        res.json(loans);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// @desc    Get all categories and products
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
// Loan repayment schedule and other features...

// @desc    Get loan repayment schedule
// @route   GET /api/loans/:id/schedule
// @access  Private (Customer)
exports.getLoanSchedule = async (req, res) => {
    try {
        const schedule = await RepaymentSchedule.findAll({
            where: { loan_id: req.params.id },
            order: [['installment_no', 'ASC']]
        });
        res.json(schedule);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
