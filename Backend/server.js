require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const cron = require('node-cron');
const { connectDB, sequelize } = require('./config/db');
const { errorHandler } = require('./middlewares/errorMiddleware');
const { sendAutoNotification } = require('./controllers/notificationController');

// Import Models for Sync
const User = require('./models/User');
const Loan = require('./models/Loan');
const Payment = require('./models/Payment');
const Notification = require('./models/Notification');
const Document = require('./models/Document');
const RepaymentSchedule = require('./models/RepaymentSchedule');
const LoanDraft = require('./models/LoanDraft');
const UserActivity = require('./models/UserActivity');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const loanRoutes = require('./routes/loanRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const documentRoutes = require('./routes/documentRoutes');
const draftRoutes = require('./routes/draftRoutes');
const LoanCategory = require('./models/LoanCategory');
const LoanProduct = require('./models/LoanProduct');

// Establish Model Relationships
User.hasMany(Loan);
Loan.belongsTo(User);

User.hasOne(LoanDraft);
LoanDraft.belongsTo(User);

User.hasMany(Document);
Document.belongsTo(User);

Loan.hasMany(Document);
Document.belongsTo(Loan);

Loan.hasMany(RepaymentSchedule);
RepaymentSchedule.belongsTo(Loan);

LoanCategory.hasMany(LoanProduct, { foreignKey: 'category_id' });
LoanProduct.belongsTo(LoanCategory, { foreignKey: 'category_id' });

LoanProduct.hasMany(Loan, { foreignKey: 'loan_product_id' });
Loan.belongsTo(LoanProduct, { foreignKey: 'loan_product_id' });

Loan.hasMany(Payment);
Payment.belongsTo(Loan);

User.hasMany(Notification);
Notification.belongsTo(User);
User.hasMany(UserActivity);
UserActivity.belongsTo(User);


const app = express();

// Middlewares
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/drafts', draftRoutes);

// Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`✔ Server Running on PORT ${PORT}`);
  });
};

// Cron Jobs - Run every day at 00:00 to check for upcoming and overdue payments
cron.schedule('0 0 * * *', async () => {
  console.log('Running automated loan health checks...');
  try {
    const today = new Date().toISOString().split('T')[0];

    // 1. Mark Overdue Installments
    await RepaymentSchedule.update(
      { status: 'overdue' },
      { where: { due_date: { [sequelize.Op.lt]: today }, status: 'pending' } }
    );

    // 2. Fetch all Overdue Installments for Notification
    const overdueInst = await RepaymentSchedule.findAll({
      where: { status: 'overdue' },
      include: [{ model: Loan, include: [User] }]
    });

    for (const inst of overdueInst) {
      const message = `URGENT: Your installment #${inst.installment_no} for loan ID ${inst.loan_id} is OVERDUE. Amount payable: ${inst.total_amount}. Please pay immediately to avoid penalties.`;
      await sendAutoNotification(inst.Loan.user_id, inst.Loan.User.email, message);
    }
  } catch (error) {
    console.error('Cron job error:', error.message);
  }
});

startServer();
