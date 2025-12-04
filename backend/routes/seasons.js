const express = require('express');
const {
  getSeasons,
  getSeason,
  createSeason,
  updateSeason,
  deleteSeason,
  activateSeason,
  getSeasonStats
} = require('../controllers/seasonController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');

const router = express.Router({ mergeParams: true });

// Division routes (nested)
const divisionRouter = require('./divisions');
router.use('/:seasonId/divisions', divisionRouter);

// Standings routes (nested under divisions)
const standingRouter = require('./standings');
router.use('/:seasonId/divisions/:divisionId/standings', standingRouter);

// Public routes
router.get('/', getSeasons);
router.get('/:id', getSeason);
router.get('/:id/stats', getSeasonStats);

// Protected routes
router.post(
  '/',
  protect,
  requirePermission('season:create'),
  auditLog('season_created', 'season'),
  createSeason
);

router.put(
  '/:id',
  protect,
  requirePermission('season:update'),
  auditLog('season_updated', 'season'),
  updateSeason
);

router.delete(
  '/:id',
  protect,
  requirePermission('season:delete'),
  auditLog('season_deleted', 'season'),
  deleteSeason
);

router.put(
  '/:id/activate',
  protect,
  requirePermission('season:activate'),
  auditLog('season_updated', 'season'),
  activateSeason
);

module.exports = router;
