const Standing = require('../models/Standing');
const Division = require('../models/Division');
const { recalculateStandings, getStandingsTable } = require('../utils/standingCalculator');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get standings for a division
 * @route   GET /api/divisions/:divisionId/standings
 * @access  Public
 */
exports.getStandings = async (req, res) => {
  try {
    const { divisionId } = req.params;
    const { seasonId } = req.query;

    const query = { division: divisionId };
    if (seasonId) query.season = seasonId;

    const standings = await getStandingsTable(divisionId, seasonId);

    res.status(200).json({
      success: true,
      count: standings.length,
      data: standings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get single team standing
 * @route   GET /api/standings/:id
 * @access  Public
 */
exports.getStanding = async (req, res) => {
  try {
    const standing = await Standing.findById(req.params.id)
      .populate('team', 'name shortName logo')
      .populate('division', 'name')
      .populate('season', 'name')
      .populate('league', 'name');

    if (!standing) {
      return res.status(404).json({
        success: false,
        error: 'Standing not found'
      });
    }

    res.status(200).json({
      success: true,
      data: standing
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Recalculate standings for a division
 * @route   POST /api/divisions/:divisionId/standings/recalculate
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.recalculateStandings = async (req, res) => {
  try {
    const { divisionId } = req.params;
    const { seasonId } = req.body;

    const division = await Division.findById(divisionId);
    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    const standings = await recalculateStandings(divisionId, seasonId || division.season);

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'standing_recalculated',
      entityType: 'division',
      entityId: divisionId,
      description: `Standings recalculated for division: ${division.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Standings recalculated successfully',
      data: standings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get team's standing history
 * @route   GET /api/teams/:teamId/standings
 * @access  Public
 */
exports.getTeamStandings = async (req, res) => {
  try {
    const standings = await Standing.find({ team: req.params.teamId })
      .populate('division', 'name')
      .populate('season', 'name')
      .sort({ 'season.startDate': -1 });

    res.status(200).json({
      success: true,
      count: standings.length,
      data: standings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Export standings to various formats
 * @route   GET /api/divisions/:divisionId/standings/export
 * @access  Public
 */
exports.exportStandings = async (req, res) => {
  try {
    const { divisionId } = req.params;
    const { seasonId, format = 'json' } = req.query;

    const {
      exportToJSON,
      exportToCSV,
      exportToPDF,
      exportDetailedJSON
    } = require('../utils/standingExporter');

    let data, contentType, filename;
    const division = await Division.findById(divisionId).populate('season');

    switch (format.toLowerCase()) {
      case 'csv':
        data = await exportToCSV(divisionId, seasonId);
        contentType = 'text/csv';
        filename = `standings-${division.name}-${Date.now()}.csv`;
        break;

      case 'pdf':
        data = await exportToPDF(divisionId, seasonId);
        contentType = 'application/pdf';
        filename = `standings-${division.name}-${Date.now()}.pdf`;
        break;

      case 'detailed':
        data = await exportDetailedJSON(divisionId, seasonId);
        contentType = 'application/json';
        filename = `standings-detailed-${division.name}-${Date.now()}.json`;
        break;

      case 'json':
      default:
        data = await exportToJSON(divisionId, seasonId);
        contentType = 'application/json';
        filename = `standings-${division.name}-${Date.now()}.json`;
        break;
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(data);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Create standings snapshot for historical tracking
 * @route   POST /api/divisions/:divisionId/standings/snapshot
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.createSnapshot = async (req, res) => {
  try {
    const { divisionId } = req.params;
    const { seasonId, matchweek } = req.body;

    const StandingHistory = require('../models/StandingHistory');
    const snapshot = await StandingHistory.createSnapshot(divisionId, seasonId, matchweek);

    await AuditLog.logAction({
      user: req.user._id,
      action: 'standing_snapshot_created',
      entityType: 'division',
      entityId: divisionId,
      description: `Standings snapshot created for matchweek ${matchweek}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(201).json({
      success: true,
      message: 'Snapshot created successfully',
      data: snapshot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get historical standings snapshots
 * @route   GET /api/divisions/:divisionId/standings/history
 * @access  Public
 */
exports.getStandingsHistory = async (req, res) => {
  try {
    const { divisionId } = req.params;
    const { seasonId } = req.query;

    const StandingHistory = require('../models/StandingHistory');
    const history = await StandingHistory.find({
      division: divisionId,
      season: seasonId
    })
    .populate('standings.team', 'name shortName logo')
    .sort({ matchweek: 1 });

    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get team position trend over time
 * @route   GET /api/teams/:teamId/position-trend
 * @access  Public
 */
exports.getPositionTrend = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { divisionId, seasonId } = req.query;

    if (!divisionId || !seasonId) {
      return res.status(400).json({
        success: false,
        error: 'Division ID and Season ID are required'
      });
    }

    const StandingHistory = require('../models/StandingHistory');
    const trend = await StandingHistory.getPositionTrend(teamId, divisionId, seasonId);

    res.status(200).json({
      success: true,
      data: trend
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get standings comparison between two matchweeks
 * @route   GET /api/divisions/:divisionId/standings/compare
 * @access  Public
 */
exports.compareStandings = async (req, res) => {
  try {
    const { divisionId } = req.params;
    const { seasonId, matchweek1, matchweek2 } = req.query;

    if (!matchweek1 || !matchweek2) {
      return res.status(400).json({
        success: false,
        error: 'Two matchweeks are required for comparison'
      });
    }

    const StandingHistory = require('../models/StandingHistory');
    
    const [snapshot1, snapshot2] = await Promise.all([
      StandingHistory.findOne({
        division: divisionId,
        season: seasonId,
        matchweek: matchweek1
      }).populate('standings.team', 'name shortName logo'),
      StandingHistory.findOne({
        division: divisionId,
        season: seasonId,
        matchweek: matchweek2
      }).populate('standings.team', 'name shortName logo')
    ]);

    if (!snapshot1 || !snapshot2) {
      return res.status(404).json({
        success: false,
        error: 'One or both snapshots not found'
      });
    }

    // Calculate changes
    const comparison = snapshot2.standings.map(s2 => {
      const s1 = snapshot1.standings.find(s => s.team._id.toString() === s2.team._id.toString());
      
      return {
        team: s2.team,
        matchweek1: {
          position: s1 ? s1.position : null,
          points: s1 ? s1.points : null,
          played: s1 ? s1.played : null
        },
        matchweek2: {
          position: s2.position,
          points: s2.points,
          played: s2.played
        },
        changes: {
          positionChange: s1 ? s1.position - s2.position : null,
          pointsGained: s1 ? s2.points - s1.points : null,
          matchesPlayed: s1 ? s2.played - s1.played : null
        }
      };
    });

    res.status(200).json({
      success: true,
      data: {
        matchweek1: matchweek1,
        matchweek2: matchweek2,
        comparison
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
