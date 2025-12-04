const Fixture = require('../models/Fixture');
const Division = require('../models/Division');
const Team = require('../models/Team');
const AuditLog = require('../models/AuditLog');
const { updateStandingsFromFixture } = require('../utils/standingCalculator');
const { notifyFixtureScheduled, notifyResultPosted } = require('../utils/notificationService');

/**
 * @desc    Get all fixtures
 * @route   GET /api/fixtures
 * @access  Public
 */
exports.getFixtures = async (req, res) => {
  try {
    const { league, season, division, status, team, startDate, endDate } = req.query;
    
    const query = {};
    if (league) query.league = league;
    if (season) query.season = season;
    if (division) query.division = division;
    if (status) query.status = status;
    if (team) {
      query.$or = [{ homeTeam: team }, { awayTeam: team }];
    }
    if (startDate || endDate) {
      query.scheduledDate = {};
      if (startDate) query.scheduledDate.$gte = new Date(startDate);
      if (endDate) query.scheduledDate.$lte = new Date(endDate);
    }

    const fixtures = await Fixture.find(query)
      .populate('homeTeam', 'name shortName logo')
      .populate('awayTeam', 'name shortName logo')
      .populate('division', 'name')
      .populate('referee', 'name')
      .sort({ scheduledDate: 1 });

    res.status(200).json({
      success: true,
      count: fixtures.length,
      data: fixtures
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get single fixture
 * @route   GET /api/fixtures/:id
 * @access  Public
 */
exports.getFixture = async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id)
      .populate('homeTeam', 'name shortName logo colors')
      .populate('awayTeam', 'name shortName logo colors')
      .populate('division', 'name')
      .populate('league', 'name')
      .populate('season', 'name')
      .populate('referee', 'name')
      .populate('assistantReferees', 'name')
      .populate('fourthOfficial', 'name')
      .populate('dataEnteredBy', 'name')
      .populate('verifiedBy', 'name');

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    res.status(200).json({
      success: true,
      data: fixture
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Create fixture
 * @route   POST /api/fixtures
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.createFixture = async (req, res) => {
  try {
    req.body.createdBy = req.user._id;
    
    const fixture = await Fixture.create(req.body);

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'fixture_created',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Fixture created: Match #${fixture.matchNumber}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    // Send notifications
    await notifyFixtureScheduled(fixture);

    res.status(201).json({
      success: true,
      data: fixture
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Update fixture
 * @route   PUT /api/fixtures/:id
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.updateFixture = async (req, res) => {
  try {
    let fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    const oldData = fixture.toObject();
    fixture = await Fixture.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'fixture_updated',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Fixture updated: Match #${fixture.matchNumber}`,
      changes: {
        before: oldData,
        after: fixture.toObject()
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: fixture
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Delete fixture
 * @route   DELETE /api/fixtures/:id
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.deleteFixture = async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    if (fixture.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete completed fixture'
      });
    }

    await fixture.deleteOne();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'fixture_deleted',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Fixture deleted: Match #${fixture.matchNumber}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Fixture deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Enter match result
 * @route   POST /api/fixtures/:id/result
 * @access  Private (DATA_CLERK+)
 */
exports.enterResult = async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    if (fixture.status === 'completed' && fixture.isVerified) {
      return res.status(400).json({
        success: false,
        error: 'Cannot modify verified result'
      });
    }

    // Update result
    fixture.result = req.body.result;
    fixture.status = 'completed';
    fixture.dataEnteredBy = req.user._id;
    fixture.dataEnteredAt = new Date();
    
    // Determine winner
    fixture.determineWinner();
    
    await fixture.save();

    // Update standings
    await updateStandingsFromFixture(fixture._id);

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'result_entered',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Result entered: ${fixture.result.homeScore}-${fixture.result.awayScore}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    // Send notifications
    await notifyResultPosted(fixture);

    res.status(200).json({
      success: true,
      data: fixture
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Add match event
 * @route   POST /api/fixtures/:id/events
 * @access  Private (DATA_CLERK+)
 */
exports.addEvent = async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    fixture.addEvent(req.body);
    await fixture.save();

    res.status(200).json({
      success: true,
      data: fixture
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Verify match result
 * @route   PUT /api/fixtures/:id/verify
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.verifyResult = async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    if (fixture.status !== 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Can only verify completed fixtures'
      });
    }

    fixture.isVerified = true;
    fixture.verifiedBy = req.user._id;
    fixture.verifiedAt = new Date();
    await fixture.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'result_verified',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Result verified: Match #${fixture.matchNumber}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: fixture
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get match summary
 * @route   GET /api/fixtures/:id/summary
 * @access  Public
 */
exports.getMatchSummary = async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id)
      .populate('homeTeam', 'name shortName logo')
      .populate('awayTeam', 'name shortName logo');

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    const summary = fixture.getMatchSummary();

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
};
