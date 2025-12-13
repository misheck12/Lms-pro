const ReportingService = require('../services/reportingService');
const { ROLES } = require('../config/permissions');

// SUPERADMIN Reports
exports.getSystemUsageReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const report = await ReportingService.generateSystemUsageReport(start, end);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getSystemFinancialReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const report = await ReportingService.generateSystemFinancialReport(start, end);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// LEAGUE_ADMIN Reports
exports.getLeaguePerformanceReport = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const report = await ReportingService.generateLeaguePerformanceReport(leagueId, start, end);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getLeagueFinancialReport = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const report = await ReportingService.generateLeagueFinancialReport(leagueId, start, end);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// LEAGUE_MANAGER Reports
exports.getOperationalEfficiencyReport = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const report = await ReportingService.generateOperationalEfficiencyReport(leagueId, start, end);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAttendanceReport = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const report = await ReportingService.generateAttendanceReport(leagueId, start, end);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// TEAM_MANAGER Reports
exports.getTeamPerformanceReport = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const report = await ReportingService.generateTeamPerformanceReport(teamId, start, end);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// REFEREE Reports
exports.getRefereeMatchHistoryReport = async (req, res) => {
  try {
    const refereeId = req.params.refereeId || req.user._id;
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const report = await ReportingService.generateRefereeMatchHistoryReport(refereeId, start, end);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// DATA_CLERK Reports
exports.getDataQualityReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    
    const report = await ReportingService.generateDataQualityReport(start, end);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// VIEWER Reports
exports.getStatisticalSummary = async (req, res) => {
  try {
    const { leagueId, seasonId } = req.params;
    const report = await ReportingService.generateStatisticalSummary(leagueId, seasonId);
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
