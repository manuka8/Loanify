const UserActivity = require('../models/UserActivity');

/**
 * Logs a user activity to the database.
 * @param {number} userId - The ID of the user performing the action.
 * @param {string} action - The action name (e.g., 'LOGIN', 'LOAN_APPLICATION').
 * @param {string} description - A human-readable description of the activity.
 * @param {object} metadata - Optional JSON metadata related to the activity.
 */
const logActivity = async (userId, action, description, metadata = {}) => {
    try {
        await UserActivity.create({
            user_id: userId,
            action,
            description,
            metadata: JSON.stringify(metadata)
        });
    } catch (error) {
        console.error('Failed to log user activity:', error);
    }
};

module.exports = { logActivity };
