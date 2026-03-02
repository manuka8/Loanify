const Payment = require('../models/Payment');
const Loan = require('../models/Loan');
const RepaymentSchedule = require('../models/RepaymentSchedule');

// @desc    Make a payment for a loan
// @route   POST /api/payments
// @access  Private (Customer)
exports.makePayment = async (req, res) => {
    const { loan_id, amount_paid } = req.body;

    try {
        const loan = await Loan.findOne({
            where: { id: loan_id, user_id: req.user.id }
        });

        if (!loan) {
            return res.status(404).json({ message: 'Loan not found for this user' });
        }

        // Create the payment record
        const payment = await Payment.create({
            loan_id,
            amount_paid,
            status: 'completed'
        });

        // Advanced Tracking: Find earliest pending installment
        const nextInstallment = await RepaymentSchedule.findOne({
            where: {
                loan_id,
                status: ['pending', 'overdue']
            },
            order: [['installment_no', 'ASC']]
        });

        if (nextInstallment) {
            // Check if payment covers the installment (Simple logic: mark as paid if amount >= installment amount)
            if (parseFloat(amount_paid) >= parseFloat(nextInstallment.total_amount)) {
                nextInstallment.status = 'paid';
                await nextInstallment.save();
            } else {
                nextInstallment.status = 'partially_paid';
                await nextInstallment.save();
            }
        }

        // Check if entire loan is completed
        const totalPaid = await Payment.sum('amount_paid', { where: { loan_id } });
        if (totalPaid >= loan.total_payable) {
            loan.status = 'completed';
            await loan.save();
        }

        res.status(201).json(payment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get payment history
// @route   GET /api/payments/history/:loan_id
// @access  Private (Customer)
exports.getPaymentHistory = async (req, res) => {
    const { loan_id } = req.params;

    try {
        const payments = await Payment.findAll({
            where: { loan_id },
            order: [['payment_date', 'DESC']]
        });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
