const Season = require('../models/Season');
const League = require('../models/League');
const Division = require('../models/Division');
const Fixture = require('../models/Fixture');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get all seasons for a league
 * @route   GET /api/leagues/:leagueId/seasons
 * @access  Public
 */
exports.getSeasons = async (req, res) => {
  try {
    const { status } = req.query;
    
    const query = { league: req.params.leagueId };
    if (status) query.status = status;

    const seasons = await Season.find(query)
      .populate('createdBy', 'name email')
      .populate('league', 'name')
      .sort({ startDate: -1 });

    res.status(200).json({
      success: true,
      count: seasons.length,
      data: seasons
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get single season
 * @route   GET /api/seasons/:id
 * @access  Public
 */
exports.getSeason = async (req, res) => {
  try {
    const season = await Season.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('league', 'name');

    if (!season) {
      return res.status(404).json({
        success: false,
        error: 'Season not found'
      });
    }

    // Get divisions count
    const divisionsCount = await Division.countDocuments({ season: season._id });

    res.status(200).json({
      success: true,
      data: {
        ...season.toObject(),
        divisionsCount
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
 * @desc    Create season
 * @route   POST /api/leagues/:leagueId/seasons
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.createSeason = async (req, res) => {
  try {
    // Verify league exists
    const league = await League.findById(req.params.leagueId);
    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    req.body.league = req.params.leagueId;
    req.body.createdBy = req.user._id;

    const season = await Season.create(req.body);

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'season_created',
      entityType: 'season',
      entityId: season._id,
      description: `Season created: ${season.name} for ${league.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(201).json({
      success: true,
      data: season
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Update season
 * @route   PUT /api/seasons/:id
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.updateSeason = async (req, res) => {
  try {
    let season = await Season.findById(req.params.id);

    if (!season) {
      return res.status(404).json({
        success: false,
        error: 'Season not found'
      });
    }

    const oldData = season.toObject();
    season = await Season.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'season_updated',
      entityType: 'season',
      entityId: season._id,
      description: `Season updated: ${season.name}`,
      changes: {
        before: oldData,
        after: season.toObject()
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: season
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Delete season
 * @route   DELETE /api/seasons/:id
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.deleteSeason = async (req, res) => {
  try {
    const season = await Season.findById(req.params.id);

    if (!season) {
      return res.status(404).json({
        success: false,
        error: 'Season not found'
      });
    }

    // Check if season has divisions
    const divisionsCount = await Division.countDocuments({ season: season._id });
    if (divisionsCount > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete season with existing divisions. Delete divisions first.'
      });
    }

    await season.deleteOne();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'season_deleted',
      entityType: 'season',
      entityId: season._id,
      description: `Season deleted: ${season.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Season deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Activate season
 * @route   PUT /api/seasons/:id/activate
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.activateSeason = async (req, res) => {
  try {
    const season = await Season.findById(req.params.id);

    if (!season) {
      return res.status(404).json({
        success: false,
        error: 'Season not found'
      });
    }

    // Deactivate other seasons in the same league
    await Season.updateMany(
      { league: season.league, _id: { $ne: season._id } },
      { status: 'completed' }
    );

    season.status = 'active';
    await season.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'season_updated',
      entityType: 'season',
      entityId: season._id,
      description: `Season activated: ${season.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: season
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get season statistics
 * @route   GET /api/seasons/:id/stats
 * @access  Public
 */
exports.getSeasonStats = async (req, res) => {
  try {
    const season = await Season.findById(req.params.id);

    if (!season) {
      return res.status(404).json({
        success: false,
        error: 'Season not found'
      });
    }

    const stats = {
      totalDivisions: await Division.countDocuments({ season: season._id }),
      totalFixtures: await Fixture.countDocuments({ season: season._id }),
      completedFixtures: await Fixture.countDocuments({ 
        season: season._id, 
        status: 'completed' 
      }),
      upcomingFixtures: await Fixture.countDocuments({ 
        season: season._id, 
        status: 'scheduled' 
      })
    };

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
};
