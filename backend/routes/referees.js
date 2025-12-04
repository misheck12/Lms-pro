const express = require('express');
const {
  getReferees,
  assignReferee,
  getRefereeAssignments,
  autoAssignReferees
} = require('../controllers/refereeController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');

const router = express.Router();

// Get available referees
router.get(
  '/',
  protect,
  requirePermission('fixture:update'),
  getReferees
);

// Get referee assignments
router.get(
  '/:id/assignments',
  protect,
  getRefereeAssignments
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

module.exports = router;
