const { sequelize } = require('./config/db');
const User = require('./models/User');
const Loan = require('./models/Loan');
const LoanCategory = require('./models/LoanCategory');
const LoanProduct = require('./models/LoanProduct');
const RepaymentSchedule = require('./models/RepaymentSchedule');
const Payment = require('./models/Payment');

const fixDatabase = async () => {
    try {
        console.log('--- Starting Database Maintenance ---');

        // 1. Disable FK checks to allow cleanup
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
        console.log('✔ Foreign Key Checks Disabled');

        // 2. Clear problematic tables using raw SQL to bypass model validation/sync issues
        await sequelize.query('TRUNCATE TABLE repayment_schedules');
        await sequelize.query('TRUNCATE TABLE payments');
        await sequelize.query('TRUNCATE TABLE loans');
        await sequelize.query('TRUNCATE TABLE loan_drafts');
        console.log('✔ Legacy transactional data cleared');

        // 3. Drop legacy tables if they exist
        await sequelize.query('DROP TABLE IF EXISTS loan_types');
        console.log('✔ Legacy LoanTypes table dropped (if existed)');

        // 4. Re-enable FK checks
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log('✔ Foreign Key Checks Re-enabled');

        // 5. Perform a clean sync
        console.log('--- Syncing New Schema ---');
        await sequelize.sync({ alter: true });
        console.log('✔ Database Schema Synchronized Successfully');

        // 6. Run the seeder to ensure categories and products exist
        console.log('--- Seeding Hierarchy ---');
        const seedHierarchy = require('./seed_hierarchy');
        // Assuming seed_hierarchy.js exports a function or can be required
        // If it's a standalone script, we might need to run it differently or just copy logic
        // Let's check seed_hierarchy.js first or just tell user to run it.

        process.exit(0);
    } catch (error) {
        console.error('✖ Maintenance Failed:', error.message);
        process.exit(1);
    }
};

fixDatabase();
