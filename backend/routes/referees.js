const express = require('express');
const {
  getReferees,
  assignReferee,
  getRefereeAssignments,
  autoAssignReferees,
  createOrUpdateProfile,
  getRefereeProfile,
  updateAvailability,
  rateReferee,
  getRefereeStatistics,
  getAllRefereeProfiles,
  getAvailableFixtures,
  claimFixture,
  unclaimFixture
} = require('../controllers/refereeController');
const { protect } = require('../middleware/auth');
const { requirePermission, requireRole } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');
const { ROLES } = require('../constants/roles');

const router = express.Router();

// Public routes
router.get('/:id/profile', getRefereeProfile);
router.get('/:id/statistics', getRefereeStatistics);

// Get available referees
router.get(
  '/',
  protect,
  requirePermission('fixture:update'),
  getReferees
);

// Get all referee profiles
router.get(
  '/profiles/all',
  protect,
  requirePermission('fixture:update'),
  getAllRefereeProfiles
);

// Get referee assignments
router.get(
  '/:id/assignments',
  protect,
  getRefereeAssignments
);

// Create/Update referee profile
router.post(
  '/profile',
  protect,
  requireRole(ROLES.REFEREE),
  createOrUpdateProfile
);

// Update availability
router.put(
  '/availability',
  protect,
  requireRole(ROLES.REFEREE),
  updateAvailability
);

// Rate referee
router.post(
  '/:id/rate',
  protect,
  requirePermission('fixture:update'),
  auditLog('referee_rated', 'referee'),
  rateReferee
);

// Assign referee to fixture
router.post(
  '/fixtures/:id/assign',
  protect,
  requirePermission('fixture:update'),
  auditLog('referee_assigned', 'fixture'),
  assignReferee
);

// Auto-assign referees to division
router.post(
  '/divisions/:divisionId/auto-assign',
  protect,
  requirePermission('fixture:update'),
  auditLog('referees_auto_assigned', 'division'),
  autoAssignReferees
);

// Get available fixtures for claiming (REFEREE only)
router.get(
  '/available-fixtures',
  protect,
  requireRole(ROLES.REFEREE),
  getAvailableFixtures
);

// Claim a fixture (REFEREE only)
router.post(
  '/fixtures/:id/claim',
  protect,
  requireRole(ROLES.REFEREE),
  auditLog('fixture_claimed', 'fixture'),
  claimFixture
);

// Unclaim a fixture (REFEREE only)
router.post(
  '/fixtures/:id/unclaim',
  protect,
  requireRole(ROLES.REFEREE),
  auditLog('fixture_unclaimed', 'fixture'),
  unclaimFixture
);

module.exports = router;
