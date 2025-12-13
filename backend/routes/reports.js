const express = require('express');
const router = express.Router();
const {
  getSystemUsageReport,
  getSystemFinancialReport,
  getLeaguePerformanceReport,
  getLeagueFinancialReport,
  getOperationalEfficiencyReport,
  getAttendanceReport,
  getTeamPerformanceReport,
  getRefereeMatchHistoryReport,
  getDataQualityReport,
  getStatisticalSummary
} = require('../controllers/reportingController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { ROLES } = require('../config/permissions');

router.use(protect);

// SUPERADMIN Reports
router.get('/system/usage', requireRole(ROLES.SUPERADMIN), getSystemUsageReport);
router.get('/system/financial', requireRole(ROLES.SUPERADMIN), getSystemFinancialReport);

// LEAGUE_ADMIN Reports
router.get('/league/:leagueId/performance', requireRole(ROLES.LEAGUE_ADMIN), getLeaguePerformanceReport);
router.get('/league/:leagueId/financial', requireRole(ROLES.LEAGUE_ADMIN), getLeagueFinancialReport);

// LEAGUE_MANAGER Reports
router.get('/league/:leagueId/operational', requireRole(ROLES.LEAGUE_MANAGER), getOperationalEfficiencyReport);
router.get('/league/:leagueId/attendance', requireRole(ROLES.LEAGUE_MANAGER), getAttendanceReport);

// TEAM_MANAGER Reports
router.get('/team/:teamId/performance', requireRole(ROLES.TEAM_MANAGER), getTeamPerformanceReport);

// REFEREE Reports
router.get('/referee/:refereeId/history', requireRole(ROLES.REFEREE), getRefereeMatchHistoryReport);
router.get('/referee/my-history', requireRole(ROLES.REFEREE), getRefereeMatchHistoryReport);

// DATA_CLERK Reports
router.get('/data/quality', requireRole(ROLES.TEAM_MANAGER), getDataQualityReport);

// VIEWER Reports
router.get('/league/:leagueId/season/:seasonId/summary', getStatisticalSummary);

module.exports = router;
