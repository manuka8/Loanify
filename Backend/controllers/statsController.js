const { Op } = require('sequelize');
const Loan = require('../models/Loan');
const LoanProduct = require('../models/LoanProduct');
const LoanCategory = require('../models/LoanCategory');
const Payment = require('../models/Payment');
const User = require('../models/User');
const RepaymentSchedule = require('../models/RepaymentSchedule');

// @desc    Get top-level admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getAdminStats = async (req, res) => {
    try {
        const totalLoans = await Loan.count();
        const activeLoans = await Loan.count({ where: { status: { [Op.in]: ['approved', 'active'] } } });
        const pendingLoans = await Loan.count({ where: { status: 'pending' } });

        const totalRevenueResult = await Payment.sum('amount_paid', { where: { status: 'completed' } });
        const totalRevenue = parseFloat(totalRevenueResult || 0);

        // Loan Distribution by Category
        const categories = await LoanCategory.findAll({
            include: [{
                model: LoanProduct,
                include: [{
                    model: Loan,
                    attributes: ['id']
                }]
            }]
        });

        const loanStats = categories.map(cat => {
            let count = 0;
            cat.LoanProducts.forEach(prod => {
                count += prod.Loans.length;
            });
            return { name: cat.name, count };
        });

        res.json({
            totalLoans,
            activeLoans,
            pendingLoans,
            totalRevenue,
            loanStats
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get portfolio analytics stats
// @route   GET /api/admin/portfolio-stats
// @access  Private (Admin)
exports.getPortfolioStats = async (req, res) => {
    try {
        // Total AUM (Total Principal of approved loans)
        const totalAUMResult = await Loan.sum('amount', { where: { status: { [Op.in]: ['approved', 'active'] } } });
        const totalAUM = parseFloat(totalAUMResult || 0);

        // Active Customers
        const activeCustomers = await Loan.count({
            distinct: true,
            col: 'user_id',
            where: { status: { [Op.in]: ['approved', 'active'] } }
        });

        // NPA Ratio: (Loans with overdue installments / Total Active/Approved Loans)
        const activeLoanIds = await Loan.findAll({
            where: { status: { [Op.in]: ['approved', 'active'] } },
            attributes: ['id']
        }).then(loans => loans.map(l => l.id));

        const overdueLoanCount = await RepaymentSchedule.count({
            distinct: true,
            col: 'loan_id',
            where: {
                status: 'overdue',
                loan_id: { [Op.in]: activeLoanIds }
            }
        });

        const npaRatio = activeLoanIds.length > 0 ? (overdueLoanCount / activeLoanIds.length) * 100 : 0;

        // Monthly Revenue (Completed payments in the current month)
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const monthlyRevenueResult = await Payment.sum('amount_paid', {
            where: {
                status: 'completed',
                payment_date: { [Op.gte]: startOfMonth }
            }
        });
        const monthlyRevenue = parseFloat(monthlyRevenueResult || 0);

        // Portfolio Distribution (AUM by Category)
        const categories = await LoanCategory.findAll({
            include: [{
                model: LoanProduct,
                include: [{
                    model: Loan,
                    where: { status: { [Op.in]: ['approved', 'active'] } },
                    attributes: ['amount']
                }]
            }]
        });

        const portfolioDistribution = categories.map(cat => {
            let mid = 0;
            cat.LoanProducts.forEach(prod => {
                prod.Loans.forEach(loan => {
                    mid += parseFloat(loan.amount);
                });
            });
            return { name: cat.name, mid };
        });

        // Collection Performance (Last 5 months)
        // For simplicity, we'll calculate target (total due in month) vs actual (total paid in month)
        const collectionPerformance = [];
        for (let i = 4; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const month = date.toLocaleString('default', { month: 'short' });

            const mStart = new Date(date.getFullYear(), date.getMonth(), 1);
            const mEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

            const targetResult = await RepaymentSchedule.sum('total_amount', {
                where: { due_date: { [Op.between]: [mStart, mEnd] } }
            });

            const actualResult = await Payment.sum('amount_paid', {
                where: {
                    status: 'completed',
                    payment_date: { [Op.between]: [mStart, mEnd] }
                }
            });

            const target = parseFloat(targetResult || 0);
            const actual = parseFloat(actualResult || 0);

            // Convert to percentage for the chart if needed, or just values
            // The chart expects values like 95, 92 (efficiency %)
            const efficiency = target > 0 ? (actual / target) * 100 : 100;

            collectionPerformance.push({
                month,
                target: 100, // Normalized target is 100%
                actual: Math.min(Math.round(efficiency), 100)
            });
        }

        res.json({
            totalAUM,
            npaRatio: parseFloat(npaRatio.toFixed(1)),
            activeCustomers,
            monthlyRevenue,
            portfolioDistribution,
            collectionPerformance
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user-specific loan stats
// @route   GET /api/loans/stats
// @access  Private (Customer)
exports.getUserStats = async (req, res) => {
    try {
        const userId = req.user.id;

        // Total Paid Amount for this user
        const loans = await Loan.findAll({ where: { user_id: userId }, attributes: ['id'] });
        const loanIds = loans.map(l => l.id);

        const totalPaidResult = await Payment.sum('amount_paid', {
            where: {
                loan_id: { [Op.in]: loanIds },
                status: 'completed'
            }
        });
        const totalPaid = parseFloat(totalPaidResult || 0);

        // Repayment Trend (Last 6 months of payments)
        const repaymentTrend = [];
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const month = date.toLocaleString('default', { month: 'short' });

            const mStart = new Date(date.getFullYear(), date.getMonth(), 1);
            const mEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

            const amount = await Payment.sum('amount_paid', {
                where: {
                    loan_id: { [Op.in]: loanIds },
                    status: 'completed',
                    payment_date: { [Op.between]: [mStart, mEnd] }
                }
            });

            repaymentTrend.push({
                name: month,
                amount: parseFloat(amount || 0)
            });
        }

        res.json({
            totalPaid,
            repaymentTrend
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
