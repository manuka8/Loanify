const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const RepaymentSchedule = sequelize.define('RepaymentSchedule', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    loan_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    installment_no: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    due_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    principal_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    interest_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'paid', 'overdue', 'partially_paid'),
        defaultValue: 'pending'
    }
}, {
    underscored: true,
    timestamps: true
});

module.exports = RepaymentSchedule;
