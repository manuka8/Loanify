const Loan = require('../models/Loan');
const Payment = require('../models/Payment');
const { sequelize } = require('../config/db');

const generateLoanReport = async () => {
  const stats = await Loan.findAll({
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      [sequelize.fn('SUM', sequelize.col('amount')), 'total_amount']
    ],
    group: ['status']
  });
  return stats;
};

const generateRevenueReport = async () => {
  const totalPaid = await Payment.sum('amount_paid');
  const activeLoans = await Loan.count({ where: { status: 'active' } });
  
  return {
    total_revenue: totalPaid || 0,
    active_loans_count: activeLoans
  };
};

module.exports = { generateLoanReport, generateRevenueReport };
