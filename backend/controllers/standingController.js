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
    const division = await Division.findById(req.params.divisionId);

    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    const standings = await getStandingsTable(division._id, division.season);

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
 * @desc    Recalculate standings for a division
 * @route   POST /api/divisions/:divisionId/standings/recalculate
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.recalculateStandings = async (req, res) => {
  try {
    const division = await Division.findById(req.params.divisionId);

    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    const standings = await recalculateStandings(division._id, division.season);

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'standing_recalculated',
      entityType: 'division',
      entityId: division._id,
      description: `Standings recalculated for ${division.name}`,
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
 * @desc    Get team's standing
 * @route   GET /api/teams/:teamId/standing
 * @access  Public
 */
exports.getTeamStanding = async (req, res) => {
  try {
    const standing = await Standing.findOne({ team: req.params.teamId })
      .populate('team', 'name shortName logo')
      .populate('division', 'name')
      .populate('season', 'name');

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
