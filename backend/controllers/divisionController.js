const Division = require('../models/Division');
const Season = require('../models/Season');
const Team = require('../models/Team');
const Fixture = require('../models/Fixture');
const Standing = require('../models/Standing');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get all divisions for a season
 * @route   GET /api/seasons/:seasonId/divisions
 * @access  Public
 */
exports.getDivisions = async (req, res) => {
  try {
    const divisions = await Division.find({ season: req.params.seasonId })
      .populate('createdBy', 'name email')
      .populate('teams', 'name shortName logo')
      .sort({ level: 1, name: 1 });

    res.status(200).json({
      success: true,
      count: divisions.length,
      data: divisions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get single division
 * @route   GET /api/divisions/:id
 * @access  Public
 */
exports.getDivision = async (req, res) => {
  try {
    const division = await Division.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('season', 'name startDate endDate')
      .populate('league', 'name')
      .populate('teams', 'name shortName logo');

    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    // Get fixtures count
    const fixturesCount = await Fixture.countDocuments({ division: division._id });

    res.status(200).json({
      success: true,
      data: {
        ...division.toObject(),
        fixturesCount
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Create division
 * @route   POST /api/seasons/:seasonId/divisions
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.createDivision = async (req, res) => {
  try {
    // Verify season exists
    const season = await Season.findById(req.params.seasonId).populate('league');
    if (!season) {
      return res.status(404).json({
        success: false,
        error: 'Season not found'
      });
    }

    req.body.season = req.params.seasonId;
    req.body.league = season.league._id;
    req.body.createdBy = req.user._id;

    const division = await Division.create(req.body);

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'division_created',
      entityType: 'division',
      entityId: division._id,
      description: `Division created: ${division.name} in ${season.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(201).json({
      success: true,
      data: division
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Update division
 * @route   PUT /api/divisions/:id
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.updateDivision = async (req, res) => {
  try {
    let division = await Division.findById(req.params.id);

    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    const oldData = division.toObject();
    division = await Division.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'division_updated',
      entityType: 'division',
      entityId: division._id,
      description: `Division updated: ${division.name}`,
      changes: {
        before: oldData,
        after: division.toObject()
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: division
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Delete division
 * @route   DELETE /api/divisions/:id
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.deleteDivision = async (req, res) => {
  try {
    const division = await Division.findById(req.params.id);

    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    // Check if division has fixtures
    const fixturesCount = await Fixture.countDocuments({ division: division._id });
    if (fixturesCount > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete division with existing fixtures. Delete fixtures first.'
      });
    }

    // Delete associated standings
    await Standing.deleteMany({ division: division._id });

    await division.deleteOne();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'division_deleted',
      entityType: 'division',
      entityId: division._id,
      description: `Division deleted: ${division.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Division deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Add team to division
 * @route   POST /api/divisions/:id/teams
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.addTeamToDivision = async (req, res) => {
  try {
    const division = await Division.findById(req.params.id);

    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    const { teamId } = req.body;

    // Verify team exists
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Check if team already in division
    if (division.teams.includes(teamId)) {
      return res.status(400).json({
        success: false,
        error: 'Team already in this division'
      });
    }

    // Check max teams limit
    if (division.teams.length >= division.maxTeams) {
      return res.status(400).json({
        success: false,
        error: `Division is full (max ${division.maxTeams} teams)`
      });
    }

    division.teams.push(teamId);
    await division.save();

    // Update team's division and season
    team.division = division._id;
    team.season = division.season;
    await team.save();

    // Create standing entry for team
    await Standing.create({
      league: division.league,
      season: division.season,
      division: division._id,
      team: teamId
    });

    res.status(200).json({
      success: true,
      data: division
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Remove team from division
 * @route   DELETE /api/divisions/:id/teams/:teamId
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.removeTeamFromDivision = async (req, res) => {
  try {
    const division = await Division.findById(req.params.id);

    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    division.teams = division.teams.filter(
      t => t.toString() !== req.params.teamId
    );
    await division.save();

    // Remove standing entry
    await Standing.deleteOne({
      division: division._id,
      team: req.params.teamId
    });

    res.status(200).json({
      success: true,
      data: division
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};
