const express = require('express');
const router = express.Router();
const {
  getDashboardOverview,
  getTeamRoster,
  addPlayer,
  updatePlayer,
  removePlayer,
  getTeamFixtures,
  getTeamFinancials,
  sendCommunication,
  getTrainingSchedule,
  updateTrainingSchedule,
  getInjuries
} = require('../controllers/teamManagerController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { ROLES } = require('../constants/roles');

// All routes require authentication and TEAM_MANAGER role or higher
router.use(protect);
router.use(requireRole(ROLES.TEAM_MANAGER));

// Dashboard overview
router.get('/:teamId/dashboard', getDashboardOverview);

// Roster management
router.get('/:teamId/roster', getTeamRoster);
router.post('/:teamId/roster', addPlayer);
router.put('/:teamId/roster/:playerId', updatePlayer);
router.delete('/:teamId/roster/:playerId', removePlayer);

// Fixtures
router.get('/:teamId/fixtures', getTeamFixtures);

// Financials
router.get('/:teamId/financials', getTeamFinancials);

// Communications
router.post('/:teamId/communications', sendCommunication);

// Training schedule
router.get('/:teamId/training', getTrainingSchedule);
router.put('/:teamId/training', updateTrainingSchedule);

// Injury tracking
router.get('/:teamId/injuries', getInjuries);

module.exports = router;
