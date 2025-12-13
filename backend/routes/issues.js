const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { ROLES } = require('../constants/roles');
const {
  createIssue,
  getIssues,
  getIssue,
  updateIssue,
  assignIssue,
  updateIssueStatus,
  addComment,
  addAttachment,
  toggleWatcher,
  getIssueStats,
  deleteIssue
} = require('../controllers/issueController');

// @route   POST /api/issues
// @desc    Create new issue
// @access  Private
router.post('/', protect, createIssue);

// @route   GET /api/issues
// @desc    Get all issues (with filters)
// @access  Private
router.get('/', protect, getIssues);

// @route   GET /api/issues/stats
// @desc    Get issue statistics
// @access  Private
router.get('/stats', protect, getIssueStats);

// @route   GET /api/issues/:id
// @desc    Get single issue
// @access  Private
router.get('/:id', protect, getIssue);

// @route   PUT /api/issues/:id
// @desc    Update issue
// @access  Private
router.put('/:id', protect, updateIssue);

// @route   PUT /api/issues/:id/assign
// @desc    Assign issue to user
// @access  Private (League Manager+)
router.put('/:id/assign', protect, requireRole(ROLES.LEAGUE_MANAGER), assignIssue);

// @route   PUT /api/issues/:id/status
// @desc    Update issue status
// @access  Private
router.put('/:id/status', protect, updateIssueStatus);

// @route   POST /api/issues/:id/comments
// @desc    Add comment to issue
// @access  Private
router.post('/:id/comments', protect, addComment);

// @route   POST /api/issues/:id/attachments
// @desc    Add attachment to issue
// @access  Private
router.post('/:id/attachments', protect, addAttachment);

// @route   PUT /api/issues/:id/watchers
// @desc    Toggle watcher status
// @access  Private
router.put('/:id/watchers', protect, toggleWatcher);

// @route   DELETE /api/issues/:id
// @desc    Delete issue
// @access  Private (Reporter or Admin)
router.delete('/:id', protect, deleteIssue);

module.exports = router;
