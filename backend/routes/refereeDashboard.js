const express = require('express');
const router = express.Router();
const {
  getDashboardOverview,
  getCalendar,
  submitMatchResult,
  updateAvailability,
  getFeedback,
  getPayments,
  getCertifications,
  addCertification
} = require('../controllers/refereeDashboardController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { ROLES } = require('../config/permissions');

// All routes require authentication and REFEREE role or higher
router.use(protect);
router.use(requireRole(ROLES.REFEREE));

// Dashboard overview
router.get('/overview', getDashboardOverview);

// Calendar
router.get('/calendar', getCalendar);

// Match result submission
router.post('/fixtures/:fixtureId/result', submitMatchResult);

// Availability management
router.put('/availability', updateAvailability);

// Performance feedback
router.get('/feedback', getFeedback);

// Payment tracking
router.get('/payments', getPayments);

// Certifications and training
router.get('/certifications', getCertifications);
router.post('/certifications', addCertification);

module.exports = router;
