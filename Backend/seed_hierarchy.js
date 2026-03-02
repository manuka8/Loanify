const { sequelize } = require('./config/db');
const LoanCategory = require('./models/LoanCategory');
const LoanProduct = require('./models/LoanProduct');

const seedData = async () => {
    try {
        await sequelize.sync({ alter: true });

        // Clear existing
        await LoanProduct.destroy({ where: {} });
        await LoanCategory.destroy({ where: {} });

        // 1. Personal Loans
        const personal = await LoanCategory.create({
            name: 'Personal & Lifestyle',
            description: 'Unsecured financing for life moments, from weddings to dream vacations.',
            icon_name: 'User',
            features: ['No Collateral', '24h Approval', 'Flexible Repayment']
        });

        await LoanProduct.bulkCreate([
            {
                category_id: personal.id,
                name: 'Elite Personal Credit',
                description: 'Low-interest credit for high-income professionals.',
                interest_rate: 8.5,
                min_amount: 5000,
                max_amount: 50000,
                duration_months: 48,
                interest_type: 'fixed'
            },
            {
                category_id: personal.id,
                name: 'Flash Cash',
                description: 'Small, rapid-disbursement loans for emergencies.',
                interest_rate: 12.0,
                min_amount: 500,
                max_amount: 5000,
                duration_months: 12,
                interest_type: 'fixed'
            }
        ]);

        // 2. Real Estate
        const realEstate = await LoanCategory.create({
            name: 'Real Estate & Mortgages',
            description: 'Secure your future with property financing and low-rate home equity loans.',
            icon_name: 'Home',
            features: ['Low Downpayment', 'Long Tenure', 'Tax Benefits']
        });

        await LoanProduct.bulkCreate([
            {
                category_id: realEstate.id,
                name: 'First Home Mortgage',
                description: 'Competitive fixed rates for first-time buyers.',
                interest_rate: 4.25,
                min_amount: 100000,
                max_amount: 1000000,
                duration_months: 360,
                interest_type: 'fixed'
            }
        ]);

        // 3. Business
        const business = await LoanCategory.create({
            name: 'Business & Commercial',
            description: 'Fuel your enterprise growth with working capital or equipment financing.',
            icon_name: 'Briefcase',
            features: ['Expansion Capital', 'Invoice Financing', 'Business Mentorship']
        });

        console.log('✔ Hierarchy Seeded Successfully');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedData();
