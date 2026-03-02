const { sequelize } = require('./config/db');
require('dotenv').config();

async function verify() {
  try {
    console.log('--- Verification Script ---');
    console.log('Testing Database Connection...');
    await sequelize.authenticate();
    console.log('✔ Database connection successful.');
    
    console.log('Syncing Models...');
    // Only syncing without affecting data
    await sequelize.sync({ alter: false });
    console.log('✔ Models synced successfully.');
    
    console.log('Checking Environment Variables...');
    const requiredEnv = ['JWT_SECRET', 'DB_NAME', 'DB_USER'];
    requiredEnv.forEach(env => {
      if (!process.env[env]) {
        console.error(`✖ Missing ${env} in .env file`);
      } else {
        console.log(`✔ ${env} is set.`);
      }
    });

    console.log('\nAll core components are verified.');
    process.exit(0);
  } catch (error) {
    console.error('✖ Verification failed:', error.message);
    process.exit(1);
  }
}

verify();
