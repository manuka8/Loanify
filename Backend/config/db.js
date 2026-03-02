const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✔ Database Connected Successfully');

    console.log('✔ Checking Tables...');
    try {
      // Attempt regular sync
      await sequelize.sync({ alter: true });
    } catch (syncError) {
      if (syncError.message.includes('foreign key constraint fails')) {
        console.warn('⚠️ Constraint conflict detected. Performing emergency cleanup...');
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');

        // Truncate tables with conflicting legacy data
        const tablesToClear = ['repayment_schedules', 'payments', 'loans', 'loan_drafts'];
        for (const table of tablesToClear) {
          try {
            await sequelize.query(`TRUNCATE TABLE ${table}`);
          } catch (e) { /* Table might not exist yet */ }
        }

        await sequelize.query('DROP TABLE IF EXISTS loan_types');
        await sequelize.sync({ alter: true });
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log('✔ Emergency Cleanup & Sync Complete');
      } else {
        throw syncError;
      }
    }
    console.log('✔ Tables Ready');
  } catch (error) {
    console.error('✖ Database Connection Failed:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
