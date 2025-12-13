const express = require('express');
const router = express.Router();
const {
  getLiveMatches,
  getMatchDetails,
  updateMatchStatus,
  addMatchEvent,
  updateMatchStatistics,
  updateHalfTimeScore,
  deleteMatchEvent,
  getDataEntryHistory,
  getTeamPlayers
} = require('../controllers/dataClerkController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { ROLES } = require('../config/permissions');

// All routes require authentication and DATA_CLERK role or higher
router.use(protect);
router.use(requireRole(ROLES.TEAM_MANAGER)); // DATA_CLERK would be same level as TEAM_MANAGER

// Live matches
router.get('/live-matches', getLiveMatches);

// Match details
router.get('/matches/:fixtureId', getMatchDetails);

// Match status
router.put('/matches/:fixtureId/status', updateMatchStatus);

// Match events
router.post('/matches/:fixtureId/events', addMatchEvent);
router.delete('/matches/:fixtureId/events/:eventId', deleteMatchEvent);

// Match statistics
router.put('/matches/:fixtureId/statistics', updateMatchStatistics);

// Half-time score
router.put('/matches/:fixtureId/halftime', updateHalfTimeScore);

// Data entry history
router.get('/history', getDataEntryHistory);

// Team players
router.get('/teams/:teamId/players', getTeamPlayers);

module.exports = router;
