const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const LoanDraft = sequelize.define('LoanDraft', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    step_index: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    draft_data: {
        type: DataTypes.JSON,
        allowNull: false
    }
}, {
    timestamps: true
});

module.exports = LoanDraft;
