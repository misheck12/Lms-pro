const express = require('express');
const router = express.Router();
const {
  getLeagueOverview,
  getLeagueTeams,
  getLeagueReferees,
  getLeagueFinancial,
  getLeagueReports,
  updateLeagueSettings,
  assignRefereeToLeague,
  getLeagueSchedule,
  getLeagueDataClerks,
  assignDataClerkToLeague,
  searchUsers
} = require('../controllers/leagueAdminController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { ROLES } = require('../constants/roles');

// All routes require LEAGUE_ADMIN role or higher
router.use(protect);
router.use(requireRole(ROLES.LEAGUE_ADMIN));

// User search (must be before :leagueId routes)
router.get('/users/search', searchUsers);

// League overview and statistics
router.get('/:leagueId/overview', getLeagueOverview);

// Team management
router.get('/:leagueId/teams', getLeagueTeams);

// Referee management
router.get('/:leagueId/referees', getLeagueReferees);
router.post('/:leagueId/referees/assign', assignRefereeToLeague);

// Data Clerk management
router.get('/:leagueId/clerks', getLeagueDataClerks);
router.post('/:leagueId/clerks/assign', assignDataClerkToLeague);

// Financial management

// Financial management
router.get('/:leagueId/financial', getLeagueFinancial);

// Reports and analytics
router.get('/:leagueId/reports', getLeagueReports);

// Schedule configuration
router.get('/:leagueId/schedule', getLeagueSchedule);

// League settings
router.put('/:leagueId/settings', updateLeagueSettings);

module.exports = router;
