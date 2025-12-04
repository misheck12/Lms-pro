const Division = require('../models/Division');
const Fixture = require('../models/Fixture');
const Team = require('../models/Team');
const AuditLog = require('../models/AuditLog');
const {
  generateRoundRobinFixtures,
  generateSingleRoundRobin,
  generateKnockoutFixtures,
  assignVenues,
  distributeFixtures,
  checkConflicts,
  optimizeSchedule
} = require('../utils/fixtureGenerator');

/**
 * @desc    Generate fixtures for a division
 * @route   POST /api/divisions/:divisionId/generate-fixtures
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.generateFixtures = async (req, res) => {
  try {
    const { divisionId } = req.params;
    const { format, startDate, endDate, optimize } = req.body;

    const division = await Division.findById(divisionId)
      .populate('teams')
      .populate('season')
      .populate('league');

    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    if (division.teams.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Need at least 2 teams to generate fixtures'
      });
    }

    // Check if fixtures already exist
    const existingFixtures = await Fixture.countDocuments({ division: divisionId });
    if (existingFixtures > 0) {
      return res.status(400).json({
        success: false,
        error: 'Fixtures already exist for this division. Delete them first.'
      });
    }

    let fixtures = [];
    const teamIds = division.teams.map(t => t._id);

    // Generate based on format
    switch (format) {
      case 'double-round-robin':
        fixtures = await generateRoundRobinFixtures(
          divisionId,
          division.season._id,
          division.league._id,
          teamIds,
          startDate
        );
        break;
      
      case 'single-round-robin':
        fixtures = await generateSingleRoundRobin(
          divisionId,
          division.season._id,
          division.league._id,
          teamIds,
          startDate
        );
        break;
      
      case 'knockout':
        fixtures = await generateKnockoutFixtures(
          divisionId,
          division.season._id,
          division.league._id,
          teamIds,
          startDate
        );
        break;
      
      default:
        return res.status(400).json({
          success: false,
          error: 'Invalid format. Use: double-round-robin, single-round-robin, or knockout'
        });
    }

    // Assign venues
    fixtures = await assignVenues(fixtures);

    // Distribute across date range if provided
    if (endDate) {
      fixtures = distributeFixtures(fixtures, startDate, endDate);
    }

    // Optimize schedule if requested
    if (optimize) {
      fixtures = optimizeSchedule(fixtures, teamIds);
    }

    // Check for conflicts
    const conflicts = checkConflicts(fixtures);
    if (conflicts.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Schedule conflicts detected',
        conflicts
      });
    }

    // Set created by
    fixtures.forEach(f => f.createdBy = req.user._id);

    // Save all fixtures
    const savedFixtures = await Fixture.insertMany(fixtures);

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'fixtures_generated',
      entityType: 'division',
      entityId: divisionId,
      description: `Generated ${savedFixtures.length} fixtures for ${division.name}`,
      metadata: {
        format,
        fixtureCount: savedFixtures.length
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(201).json({
      success: true,
      message: `Generated ${savedFixtures.length} fixtures`,
      data: {
        count: savedFixtures.length,
        format,
        fixtures: savedFixtures
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Preview fixtures before generation
 * @route   POST /api/divisions/:divisionId/preview-fixtures
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.previewFixtures = async (req, res) => {
  try {
    const { divisionId } = req.params;
    const { format, startDate, endDate } = req.body;

    const division = await Division.findById(divisionId)
      .populate('teams', 'name shortName')
      .populate('season')
      .populate('league');

    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    const teamIds = division.teams.map(t => t._id);
    let fixtures = [];

    switch (format) {
      case 'double-round-robin':
        fixtures = await generateRoundRobinFixtures(
          divisionId,
          division.season._id,
          division.league._id,
          teamIds,
          startDate
        );
        break;
      
      case 'single-round-robin':
        fixtures = await generateSingleRoundRobin(
          divisionId,
          division.season._id,
          division.league._id,
          teamIds,
          startDate
        );
        break;
      
      case 'knockout':
        fixtures = await generateKnockoutFixtures(
          divisionId,
          division.season._id,
          division.league._id,
          teamIds,
          startDate
        );
        break;
    }

    if (endDate) {
      fixtures = distributeFixtures(fixtures, startDate, endDate);
    }

    const conflicts = checkConflicts(fixtures);

    res.status(200).json({
      success: true,
      data: {
        count: fixtures.length,
        format,
        conflicts: conflicts.length,
        preview: fixtures.slice(0, 10), // First 10 fixtures
        summary: {
          totalFixtures: fixtures.length,
          totalRounds: Math.max(...fixtures.map(f => f.round)),
          startDate: fixtures[0]?.scheduledDate,
          endDate: fixtures[fixtures.length - 1]?.scheduledDate
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Delete all fixtures for a division
 * @route   DELETE /api/divisions/:divisionId/fixtures
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.deleteAllFixtures = async (req, res) => {
  try {
    const { divisionId } = req.params;

    const result = await Fixture.deleteMany({ division: divisionId });

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'fixtures_deleted',
      entityType: 'division',
      entityId: divisionId,
      description: `Deleted ${result.deletedCount} fixtures`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: `Deleted ${result.deletedCount} fixtures`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Reschedule fixture
 * @route   PUT /api/fixtures/:id/reschedule
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.rescheduleFixture = async (req, res) => {
  try {
    const { newDate, reason } = req.body;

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
        error: 'Cannot reschedule completed fixture'
      });
    }

    const oldDate = fixture.scheduledDate;
    fixture.scheduledDate = new Date(newDate);
    fixture.status = 'scheduled';
    
    if (!fixture.notes) fixture.notes = '';
    fixture.notes += `\nRescheduled from ${oldDate.toLocaleString()} to ${fixture.scheduledDate.toLocaleString()}. Reason: ${reason || 'Not specified'}`;

    await fixture.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'fixture_rescheduled',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Fixture rescheduled: ${oldDate.toLocaleString()} → ${fixture.scheduledDate.toLocaleString()}`,
      changes: {
        before: { scheduledDate: oldDate },
        after: { scheduledDate: fixture.scheduledDate }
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
