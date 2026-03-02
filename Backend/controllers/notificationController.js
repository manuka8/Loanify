const Notification = require('../models/Notification');

// @desc    Send manual notification (Admin)
// @route   POST /api/notifications/manual
// @access  Private (Admin)
exports.sendManualNotification = async (req, res) => {
  const { user_id, message } = req.body;

  try {
    const notification = await Notification.create({
      user_id,
      message,
      type: 'manual'
    });

    res.status(201).json({ 
      message: 'System notification sent successfully',
      notification 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Utility to send automatic system notification
 * @param {number} userId - The ID of the user to notify
 * @param {string} userEmail - (Removed email logic, parameter kept for compatibility)
 * @param {string} message - The message content
 */
exports.sendAutoNotification = async (userId, userEmail, message) => {
  try {
    await Notification.create({
      user_id: userId,
      message,
      type: 'automatic'
    });
    console.log(`✔ System Notification created for User ${userId}`);
  } catch (error) {
    console.error('✖ Error creating system notification:', error.message);
  }
};
