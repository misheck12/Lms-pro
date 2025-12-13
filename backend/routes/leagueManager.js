const express = require('express');
const router = express.Router();
const {
  getDashboardOverview,
  rescheduleFixture,
  getVenues,
  sendCommunication,
  getMatchDayOperations,
  updateStandings,
  createDispute,
  getDisputes,
  resolveDispute,
  getOperationalReports
} = require('../controllers/leagueManagerController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { ROLES } = require('../constants/roles');

// All routes require authentication and LEAGUE_MANAGER role or higher
router.use(protect);
router.use(requireRole(ROLES.LEAGUE_MANAGER));

// Dashboard overview
router.get('/:leagueId/dashboard', getDashboardOverview);

// Match scheduling and rescheduling
router.put('/fixtures/:fixtureId/reschedule', rescheduleFixture);

// Venue management
router.get('/:leagueId/venues', getVenues);

// Team communications
router.post('/:leagueId/communications', sendCommunication);

// Match day operations
router.get('/:leagueId/matchday', getMatchDayOperations);

// Standings updates
router.put('/standings/:standingId', updateStandings);

// Dispute management
router.get('/:leagueId/disputes', getDisputes);
router.post('/:leagueId/disputes', createDispute);
router.put('/disputes/:fixtureId/:disputeId', resolveDispute);

// Operational reports
router.get('/:leagueId/reports/operational', getOperationalReports);

module.exports = router;
