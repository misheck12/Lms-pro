const express = require('express');
const {
  getZones,
  getZone,
  createZone,
  updateZone,
  deleteZone,
  assignTeamToZone,
  removeTeamFromZone,
  getZoneStandings,
  calculateZoneWinner,
  setZoneWinner
} = require('../controllers/zoneController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');

const router = express.Router();

// Public routes
router.get('/', getZones);
router.get('/:id', getZone);

// Protected routes
router.post(
  '/',
  protect,
  requirePermission('zone:create'),
  auditLog('zone_created', 'zone'),
  createZone
);

router.put(
  '/:id',
  protect,
  requirePermission('zone:update'),
  auditLog('zone_updated', 'zone'),
  updateZone
);

router.delete(
  '/:id',
  protect,
  requirePermission('zone:delete'),
  auditLog('zone_deleted', 'zone'),
  deleteZone
);

// Team assignment routes
router.post(
  '/:id/teams',
  protect,
  requirePermission('team:create'),
  auditLog('team_assigned_to_zone', 'zone'),
  assignTeamToZone
);

router.delete(
  '/:id/teams/:teamId',
  protect,
  requirePermission('team:delete'),
  auditLog('team_removed_from_zone', 'zone'),
  removeTeamFromZone
);

// Zone standings and winner routes
router.get('/:id/standings', getZoneStandings);

router.post(
  '/:id/calculate-winner',
  protect,
  requirePermission('division:update'),
  auditLog('zone_winner_calculated', 'zone'),
  calculateZoneWinner
);

router.put(
  '/:id/winner',
  protect,
  requirePermission('division:update'),
  auditLog('zone_winner_set', 'zone'),
  setZoneWinner
);

module.exports = router;
