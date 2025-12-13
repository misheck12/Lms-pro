const express = require('express');
const router = express.Router();
const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearReadNotifications,
  getPreferences,
  updatePreferences,
  sendTestNotification
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { ROLES } = require('../config/permissions');

// All routes require authentication
router.use(protect);

// Get notifications
router.get('/', getNotifications);

// Get unread count
router.get('/unread-count', getUnreadCount);

// Mark as read
router.put('/:id/read', markAsRead);

// Mark all as read
router.put('/read-all', markAllAsRead);

// Delete notification
router.delete('/:id', deleteNotification);

// Clear read notifications
router.delete('/clear-read', clearReadNotifications);

// Preferences
router.get('/preferences', getPreferences);
router.put('/preferences', updatePreferences);

// Test notification (SUPERADMIN only)
router.post('/test', requireRole(ROLES.SUPERADMIN), sendTestNotification);

module.exports = router;
