const Fixture = require('../models/Fixture');
const Team = require('../models/Team');
const Standing = require('../models/Standing');
const AuditLog = require('../models/AuditLog');
const { updateStandingsFromFixture } = require('../utils/standingCalculator');
const { notifyResultPosted } = require('../utils/notificationService');

/**
 * @desc    Enter match result
 * @route   POST /api/fixtures/:id/result
 * @access  Private (DATA_CLERK+)
 */
exports.enterResult = async (req, res) => {
  try {
    const { homeScore, awayScore, halfTimeHomeScore, halfTimeAwayScore, penalties } = req.body;

    const fixture = await Fixture.findById(req.params.id)
      .populate('homeTeam', 'name')
      .populate('awayTeam', 'name');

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
    fixture.result.homeScore = homeScore;
    fixture.result.awayScore = awayScore;
    fixture.result.halfTimeHomeScore = halfTimeHomeScore || 0;
    fixture.result.halfTimeAwayScore = halfTimeAwayScore || 0;
    
    if (penalties) {
      fixture.result.penalties = penalties;
    }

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
      description: `Result entered: ${fixture.homeTeam.name} ${homeScore}-${awayScore} ${fixture.awayTeam.name}`,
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
 * @desc    Update match statistics
 * @route   PUT /api/fixtures/:id/statistics
 * @access  Private (DATA_CLERK+)
 */
exports.updateStatistics = async (req, res) => {
  try {
    const { homeTeam, awayTeam } = req.body;

    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    if (fixture.isVerified) {
      return res.status(400).json({
        success: false,
        error: 'Cannot modify verified match statistics'
      });
    }

    fixture.statistics.homeTeam = { ...fixture.statistics.homeTeam, ...homeTeam };
    fixture.statistics.awayTeam = { ...fixture.statistics.awayTeam, ...awayTeam };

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
 * @desc    Add match event
 * @route   POST /api/fixtures/:id/events
 * @access  Private (DATA_CLERK+)
 */
exports.addMatchEvent = async (req, res) => {
  try {
    const { type, team, player, minute, addedTime, additionalInfo, assistedBy, playerOut } = req.body;

    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    if (fixture.isVerified) {
      return res.status(400).json({
        success: false,
        error: 'Cannot add events to verified match'
      });
    }

    const event = {
      type,
      team,
      player,
      minute,
      addedTime: addedTime || 0,
      additionalInfo
    };

    if (assistedBy) event.assistedBy = assistedBy;
    if (playerOut) event.playerOut = playerOut;

    // Add event and update score if needed
    fixture.addEvent(event);
    
    await fixture.save();

    // Update player statistics
    await updatePlayerStats(player, type, team);

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'match_event_added',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Match event added: ${type} at ${minute}'`,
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
 * @desc    Update match event
 * @route   PUT /api/fixtures/:id/events/:eventId
 * @access  Private (DATA_CLERK+)
 */
exports.updateMatchEvent = async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    if (fixture.isVerified) {
      return res.status(400).json({
        success: false,
        error: 'Cannot modify verified match events'
      });
    }

    const event = fixture.events.id(req.params.eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    Object.assign(event, req.body);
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
 * @desc    Delete match event
 * @route   DELETE /api/fixtures/:id/events/:eventId
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.deleteMatchEvent = async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    if (fixture.isVerified) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete events from verified match'
      });
    }

    const event = fixture.events.id(req.params.eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    event.deleteOne();
    await fixture.save();

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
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
    const fixture = await Fixture.findById(req.params.id)
      .populate('homeTeam', 'name')
      .populate('awayTeam', 'name');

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

    if (fixture.isVerified) {
      return res.status(400).json({
        success: false,
        error: 'Result already verified'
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
      description: `Result verified: ${fixture.homeTeam.name} ${fixture.result.homeScore}-${fixture.result.awayScore} ${fixture.awayTeam.name}`,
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
 * @desc    Get match timeline
 * @route   GET /api/fixtures/:id/timeline
 * @access  Public
 */
exports.getMatchTimeline = async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id)
      .populate('homeTeam', 'name shortName logo')
      .populate('awayTeam', 'name shortName logo')
      .populate('events.player', 'firstName lastName')
      .populate('events.assistedBy', 'firstName lastName')
      .populate('events.playerOut', 'firstName lastName');

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    // Sort events by minute
    const timeline = fixture.events.sort((a, b) => {
      if (a.minute !== b.minute) return a.minute - b.minute;
      return a.addedTime - b.addedTime;
    });

    res.status(200).json({
      success: true,
      data: {
        fixture: {
          homeTeam: fixture.homeTeam,
          awayTeam: fixture.awayTeam,
          result: fixture.result,
          status: fixture.status
        },
        timeline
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
 * Helper function to update player statistics
 */
async function updatePlayerStats(playerId, eventType, teamId) {
  try {
    const team = await Team.findById(teamId);
    if (!team) return;

    const player = team.players.id(playerId);
    if (!player) return;

    switch (eventType) {
      case 'goal':
      case 'penalty_goal':
        player.stats.goals += 1;
        break;
      case 'yellow_card':
        player.stats.yellowCards += 1;
        break;
      case 'red_card':
        player.stats.redCards += 1;
        break;
    }

    await team.save();
  } catch (error) {
    console.error('Error updating player stats:', error);
  }
}
