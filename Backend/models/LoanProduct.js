const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const LoanProduct = sequelize.define('LoanProduct', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    category_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    interest_rate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false
    },
    min_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    max_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    duration_months: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    interest_type: {
        type: DataTypes.ENUM('fixed', 'reducing'),
        defaultValue: 'fixed'
    },
    processing_fee_percent: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 1.00
    }
}, {
    underscored: true,
    timestamps: true
});

module.exports = LoanProduct;
