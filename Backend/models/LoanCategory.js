const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const LoanCategory = sequelize.define('LoanCategory', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    icon_name: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'Briefcase'
    },
    features: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: []
    }
}, {
    underscored: true,
    timestamps: true
});

module.exports = LoanCategory;
