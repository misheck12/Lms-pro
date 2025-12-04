const express = require('express');
const {
  getTeams,
  getTeam,
  createTeam,
  updateTeam,
  deleteTeam,
  addPlayer,
  updatePlayer,
  removePlayer,
  getTeamStats,
  getTeamFixtures
} = require('../controllers/teamController');
const { protect } = require('../middleware/auth');
const { requirePermission, requireOwnership } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');

const router = express.Router();

// Public routes
router.get('/', getTeams);
router.get('/:id', getTeam);
router.get('/:id/stats', getTeamStats);
router.get('/:id/fixtures', getTeamFixtures);

// Protected routes
router.post(
  '/',
  protect,
  requirePermission('team:create'),
  auditLog('team_created', 'team'),
  createTeam
);

router.put(
  '/:id',
  protect,
  requireOwnership('Team', 'id'),
  requirePermission('team:update'),
  auditLog('team_updated', 'team'),
  updateTeam
);

router.delete(
  '/:id',
  protect,
  requirePermission('team:delete'),
  auditLog('team_deleted', 'team'),
  deleteTeam
);

// Player management
router.post(
  '/:id/players',
  protect,
  requireOwnership('Team', 'id'),
  requirePermission('player:add'),
  addPlayer
);

router.put(
  '/:id/players/:playerId',
  protect,
  requireOwnership('Team', 'id'),
  requirePermission('player:update'),
  updatePlayer
);

router.delete(
  '/:id/players/:playerId',
  protect,
  requireOwnership('Team', 'id'),
  requirePermission('player:remove'),
  removePlayer
);

module.exports = router;
