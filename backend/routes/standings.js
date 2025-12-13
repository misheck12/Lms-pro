const express = require('express');
const {
  getStandings,
  getStanding,
  recalculateStandings,
  getTeamStandings,
  exportStandings,
  createSnapshot,
  getStandingsHistory,
  getPositionTrend,
  compareStandings
} = require('../controllers/standingController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');

const router = express.Router();

// Public routes
router.get('/divisions/:divisionId/standings', getStandings);
router.get('/divisions/:divisionId/standings/export', exportStandings);
router.get('/divisions/:divisionId/standings/history', getStandingsHistory);
router.get('/divisions/:divisionId/standings/compare', compareStandings);
router.get('/:id', getStanding);
router.get('/teams/:teamId/standings', getTeamStandings);
router.get('/teams/:teamId/position-trend', getPositionTrend);

// Protected routes
router.post(
  '/divisions/:divisionId/standings/recalculate',
  protect,
  requirePermission('standing:recalculate'),
  auditLog('standing_recalculated', 'division'),
  recalculateStandings
);

router.post(
  '/divisions/:divisionId/standings/snapshot',
  protect,
  requirePermission('standing:recalculate'),
  auditLog('standing_snapshot_created', 'division'),
  createSnapshot
);

module.exports = router;
