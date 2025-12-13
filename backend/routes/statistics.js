const express = require('express');
const {
  getPlayerStatistics,
  getTeamStatistics,
  getTopScorers,
  getTopAssists,
  getDisciplinaryRecords,
  getMatchStatisticsSummary
} = require('../utils/statisticsAggregator');

const router = express.Router();

/**
 * @desc    Get player statistics
 * @route   GET /api/statistics/players/:playerId
 * @access  Public
 */
router.get('/players/:playerId', async (req, res) => {
  try {
    const { seasonId } = req.query;
    const stats = await getPlayerStatistics(req.params.playerId, seasonId);
    
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @desc    Get team statistics
 * @route   GET /api/statistics/teams/:teamId
 * @access  Public
 */
router.get('/teams/:teamId', async (req, res) => {
  try {
    const { seasonId } = req.query;
    const stats = await getTeamStatistics(req.params.teamId, seasonId);
    
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @desc    Get top scorers
 * @route   GET /api/statistics/divisions/:divisionId/top-scorers
 * @access  Public
 */
router.get('/divisions/:divisionId/top-scorers', async (req, res) => {
  try {
    const { seasonId, limit } = req.query;
    const topScorers = await getTopScorers(
      req.params.divisionId,
      seasonId,
      parseInt(limit) || 10
    );
    
    res.status(200).json({
      success: true,
      count: topScorers.length,
      data: topScorers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @desc    Get top assists
 * @route   GET /api/statistics/divisions/:divisionId/top-assists
 * @access  Public
 */
router.get('/divisions/:divisionId/top-assists', async (req, res) => {
  try {
    const { seasonId, limit } = req.query;
    const topAssisters = await getTopAssists(
      req.params.divisionId,
      seasonId,
      parseInt(limit) || 10
    );
    
    res.status(200).json({
      success: true,
      count: topAssisters.length,
      data: topAssisters
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @desc    Get disciplinary records
 * @route   GET /api/statistics/divisions/:divisionId/disciplinary
 * @access  Public
 */
router.get('/divisions/:divisionId/disciplinary', async (req, res) => {
  try {
    const { seasonId } = req.query;
    const records = await getDisciplinaryRecords(req.params.divisionId, seasonId);
    
    res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @desc    Get match statistics summary
 * @route   GET /api/statistics/fixtures/:fixtureId
 * @access  Public
 */
router.get('/fixtures/:fixtureId', async (req, res) => {
  try {
    const summary = await getMatchStatisticsSummary(req.params.fixtureId);
    
    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
