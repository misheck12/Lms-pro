const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { requirePermission, requireRole } = require('../middleware/rbac');
const { ROLES } = require('../constants/roles');
const {
  sendMessage,
  getInbox,
  getSentMessages,
  getMessage,
  replyToMessage,
  markAsRead,
  deleteMessage,
  getUnreadCount,
  createAnnouncement,
  getAnnouncements,
  getAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  addAnnouncementComment,
  addAnnouncementReaction
} = require('../controllers/communicationController');

// ============================================
// MESSAGE ROUTES
// ============================================

// @route   POST /api/communication/messages
// @desc    Send a message
// @access  Private
router.post('/messages', protect, sendMessage);

// @route   GET /api/communication/messages/inbox
// @desc    Get inbox messages
// @access  Private
router.get('/messages/inbox', protect, getInbox);

// @route   GET /api/communication/messages/sent
// @desc    Get sent messages
// @access  Private
router.get('/messages/sent', protect, getSentMessages);

// @route   GET /api/communication/messages/unread-count
// @desc    Get unread message count
// @access  Private
router.get('/messages/unread-count', protect, getUnreadCount);

// @route   GET /api/communication/messages/:id
// @desc    Get single message
// @access  Private
router.get('/messages/:id', protect, getMessage);

// @route   POST /api/communication/messages/:id/reply
// @desc    Reply to a message
// @access  Private
router.post('/messages/:id/reply', protect, replyToMessage);

// @route   PUT /api/communication/messages/:id/read
// @desc    Mark message as read
// @access  Private
router.put('/messages/:id/read', protect, markAsRead);

// @route   DELETE /api/communication/messages/:id
// @desc    Delete message
// @access  Private
router.delete('/messages/:id', protect, deleteMessage);

// ============================================
// ANNOUNCEMENT ROUTES
// ============================================

// @route   POST /api/communication/announcements
// @desc    Create announcement
// @access  Private (League Manager+)
router.post('/announcements', protect, requireRole(ROLES.LEAGUE_MANAGER), createAnnouncement);

// @route   GET /api/communication/announcements
// @desc    Get announcements
// @access  Private
router.get('/announcements', protect, getAnnouncements);

// @route   GET /api/communication/announcements/:id
// @desc    Get single announcement
// @access  Private
router.get('/announcements/:id', protect, getAnnouncement);

// @route   PUT /api/communication/announcements/:id
// @desc    Update announcement
// @access  Private (Author or Admin)
router.put('/announcements/:id', protect, updateAnnouncement);

// @route   DELETE /api/communication/announcements/:id
// @desc    Delete announcement
// @access  Private (Author or Admin)
router.delete('/announcements/:id', protect, deleteAnnouncement);

// @route   POST /api/communication/announcements/:id/comments
// @desc    Add comment to announcement
// @access  Private
router.post('/announcements/:id/comments', protect, addAnnouncementComment);

// @route   POST /api/communication/announcements/:id/reactions
// @desc    Add reaction to announcement
// @access  Private
router.post('/announcements/:id/reactions', protect, addAnnouncementReaction);

module.exports = router;
