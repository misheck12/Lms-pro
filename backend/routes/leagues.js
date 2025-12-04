const express = require('express');
const {
  getLeagues,
  getLeague,
  createLeague,
  updateLeague,
  deleteLeague,
  getLeagueStats,
  updateLeagueSettings,
  exportLeagueData
} = require('../controllers/leagueController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');

const router = express.Router();

// Season routes (nested)
const seasonRouter = require('./seasons');
router.use('/:leagueId/seasons', seasonRouter);

// Public routes
router.get('/', getLeagues);
router.get('/:id', getLeague);
router.get('/:id/stats', getLeagueStats);

// Protected routes
router.post(
  '/',
  protect,
  requirePermission('league:create'),
  auditLog('league_created', 'league'),
  createLeague
);

router.put(
  '/:id',
  protect,
  requirePermission('league:update'),
  auditLog('league_updated', 'league'),
  updateLeague
);

router.delete(
  '/:id',
  protect,
  requirePermission('league:delete'),
  auditLog('league_deleted', 'league'),
  deleteLeague
);

router.put(
  '/:id/settings',
  protect,
  requirePermission('league:settings'),
  auditLog('settings_changed', 'league'),
  updateLeagueSettings
);

router.get(
  '/:id/export',
  protect,
  requirePermission('league:read'),
  exportLeagueData
);

module.exports = router;
