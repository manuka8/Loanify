const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Loan = sequelize.define('Loan', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    loan_product_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    interest_rate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false
    },
    total_payable: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected', 'active', 'completed'),
        defaultValue: 'pending'
    },
    start_date: {
        type: DataTypes.DATE,
        allowNull: true
    },
    end_date: {
        type: DataTypes.DATE,
        allowNull: true
    },
    purpose: {
        type: DataTypes.STRING,
        allowNull: true
    },
    collateral_info: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    origination_fee: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00
    },
    contract_url: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    underscored: true,
    timestamps: true
});

module.exports = Loan;
