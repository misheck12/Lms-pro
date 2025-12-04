const express = require('express');
const {
  getStandings,
  getStanding,
  recalculateStandings,
  getTeamStandings
} = require('../controllers/standingController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');

const router = express.Router();

// Public routes
router.get('/divisions/:divisionId/standings', getStandings);
router.get('/:id', getStanding);
router.get('/teams/:teamId/standings', getTeamStandings);

// Protected routes
router.post(
  '/divisions/:divisionId/standings/recalculate',
  protect,
  requirePermission('standing:recalculate'),
  auditLog('standing_recalculated', 'division'),
  recalculateStandings
);

module.exports = router;
