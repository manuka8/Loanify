const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        logging: console.log,
    }
);

const runFix = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connected.');

        await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');

        const tables = ['repayment_schedules', 'payments', 'documents', 'loans', 'loan_drafts'];
        for (const table of tables) {
            try {
                await sequelize.query(`TRUNCATE TABLE ${table}`);
                console.log(`Truncated ${table}`);
            } catch (e) {
                console.log(`Could not truncate ${table}: ${e.message}`);
            }
        }

        await sequelize.query('DROP TABLE IF EXISTS loan_types');
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');

        console.log('Cleanup complete.');
        process.exit(0);
    } catch (err) {
        console.error('Failed:', err);
        process.exit(1);
    }
};

runFix();
