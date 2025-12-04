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
