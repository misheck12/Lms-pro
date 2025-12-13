const Fixture = require('../models/Fixture');
const MatchLineup = require('../models/MatchLineup');
const Team = require('../models/Team');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');

/**
 * @desc    Get live/ongoing matches for data entry
 * @route   GET /api/data-clerk/live-matches
 * @access  Private (DATA_CLERK+)
 */
exports.getLiveMatches = async (req, res) => {
  try {
    const { leagueId } = req.query;

    const query = {
      status: { $in: ['live', 'scheduled'] },
      scheduledDate: {
        $gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        $lte: new Date(Date.now() + 6 * 60 * 60 * 1000) // Next 6 hours
      }
    };

    if (leagueId) {
      query.league = leagueId;
    }

    const matches = await Fixture.find(query)
      .populate('homeTeam awayTeam league division', 'name')
      .populate('referee', 'name')
      .sort({ scheduledDate: 1 });

    res.status(200).json({
      success: true,
      count: matches.length,
      data: matches
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get match details for data entry
 * @route   GET /api/data-clerk/matches/:fixtureId
 * @access  Private (DATA_CLERK+)
 */
exports.getMatchDetails = async (req, res) => {
  try {
    const { fixtureId } = req.params;

    const fixture = await Fixture.findById(fixtureId)
      .populate('homeTeam awayTeam league division', 'name logo')
      .populate('referee assistantReferees fourthOfficial', 'name');

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    // Get lineups if available
    const lineups = await MatchLineup.find({ fixture: fixtureId })
      .populate('team', 'name')
      .populate('startingXI.player substitutes.player', 'name position');

    res.status(200).json({
      success: true,
      data: {
        fixture,
        lineups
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
 * @desc    Update match status (start, pause, resume, end)
 * @route   PUT /api/data-clerk/matches/:fixtureId/status
 * @access  Private (DATA_CLERK+)
 */
exports.updateMatchStatus = async (req, res) => {
  try {
    const { fixtureId } = req.params;
    const { status } = req.body;

    const validStatuses = ['scheduled', 'live', 'completed', 'postponed', 'abandoned'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status'
      });
    }

    const fixture = await Fixture.findById(fixtureId);
    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    fixture.status = status;
    fixture.dataEnteredBy = req.user._id;
    fixture.dataEnteredAt = new Date();
    await fixture.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'match_status_updated',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Match status changed to ${status}`,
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
 * @desc    Add match event (goal, card, substitution, injury)
 * @route   POST /api/data-clerk/matches/:fixtureId/events
 * @access  Private (DATA_CLERK+)
 */
exports.addMatchEvent = async (req, res) => {
  try {
    const { fixtureId } = req.params;
    const { type, team, player, minute, addedTime, additionalInfo, playerOut, assistedBy } = req.body;

    const fixture = await Fixture.findById(fixtureId);
    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    const event = {
      type,
      team,
      player,
      minute,
      addedTime: addedTime || 0,
      additionalInfo,
      playerOut,
      assistedBy
    };

    fixture.events.push(event);

    // Update score if goal
    if (['goal', 'penalty_goal'].includes(type)) {
      if (team.toString() === fixture.homeTeam.toString()) {
        fixture.result.homeScore += 1;
      } else {
        fixture.result.awayScore += 1;
      }
    }

    // Handle own goal
    if (type === 'own_goal') {
      if (team.toString() === fixture.homeTeam.toString()) {
        fixture.result.awayScore += 1;
      } else {
        fixture.result.homeScore += 1;
      }
    }

    // Update statistics for cards
    if (type === 'yellow_card') {
      const teamSide = team.toString() === fixture.homeTeam.toString() ? 'homeTeam' : 'awayTeam';
      fixture.statistics[teamSide].yellowCards += 1;
    }

    if (type === 'red_card') {
      const teamSide = team.toString() === fixture.homeTeam.toString() ? 'homeTeam' : 'awayTeam';
      fixture.statistics[teamSide].redCards += 1;
    }

    fixture.dataEnteredBy = req.user._id;
    fixture.dataEnteredAt = new Date();
    await fixture.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'match_event_added',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `${type} event added at minute ${minute}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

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
 * @desc    Update match statistics
 * @route   PUT /api/data-clerk/matches/:fixtureId/statistics
 * @access  Private (DATA_CLERK+)
 */
exports.updateMatchStatistics = async (req, res) => {
  try {
    const { fixtureId } = req.params;
    const { homeTeam, awayTeam } = req.body;

    const fixture = await Fixture.findById(fixtureId);
    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    if (homeTeam) {
      fixture.statistics.homeTeam = {
        ...fixture.statistics.homeTeam,
        ...homeTeam
      };
    }

    if (awayTeam) {
      fixture.statistics.awayTeam = {
        ...fixture.statistics.awayTeam,
        ...awayTeam
      };
    }

    fixture.dataEnteredBy = req.user._id;
    fixture.dataEnteredAt = new Date();
    await fixture.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'match_statistics_updated',
      entityType: 'fixture',
      entityId: fixture._id,
      description: 'Match statistics updated',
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
 * @desc    Update half-time score
 * @route   PUT /api/data-clerk/matches/:fixtureId/halftime
 * @access  Private (DATA_CLERK+)
 */
exports.updateHalfTimeScore = async (req, res) => {
  try {
    const { fixtureId } = req.params;
    const { halfTimeHomeScore, halfTimeAwayScore } = req.body;

    const fixture = await Fixture.findById(fixtureId);
    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    fixture.result.halfTimeHomeScore = halfTimeHomeScore;
    fixture.result.halfTimeAwayScore = halfTimeAwayScore;
    fixture.dataEnteredBy = req.user._id;
    fixture.dataEnteredAt = new Date();
    await fixture.save();

    await AuditLog.logAction({
      user: req.user._id,
      action: 'halftime_score_updated',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Half-time score: ${halfTimeHomeScore}-${halfTimeAwayScore}`,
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
 * @desc    Delete match event
 * @route   DELETE /api/data-clerk/matches/:fixtureId/events/:eventId
 * @access  Private (DATA_CLERK+)
 */
exports.deleteMatchEvent = async (req, res) => {
  try {
    const { fixtureId, eventId } = req.params;

    const fixture = await Fixture.findById(fixtureId);
    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    const eventIndex = fixture.events.findIndex(e => e._id.toString() === eventId);
    if (eventIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    const event = fixture.events[eventIndex];

    // Adjust score if goal is deleted
    if (['goal', 'penalty_goal'].includes(event.type)) {
      if (event.team.toString() === fixture.homeTeam.toString()) {
        fixture.result.homeScore = Math.max(0, fixture.result.homeScore - 1);
      } else {
        fixture.result.awayScore = Math.max(0, fixture.result.awayScore - 1);
      }
    }

    if (event.type === 'own_goal') {
      if (event.team.toString() === fixture.homeTeam.toString()) {
        fixture.result.awayScore = Math.max(0, fixture.result.awayScore - 1);
      } else {
        fixture.result.homeScore = Math.max(0, fixture.result.homeScore - 1);
      }
    }

    fixture.events.splice(eventIndex, 1);
    fixture.dataEnteredBy = req.user._id;
    fixture.dataEnteredAt = new Date();
    await fixture.save();

    await AuditLog.logAction({
      user: req.user._id,
      action: 'match_event_deleted',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `${event.type} event deleted`,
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
 * @desc    Get data entry history
 * @route   GET /api/data-clerk/history
 * @access  Private (DATA_CLERK+)
 */
exports.getDataEntryHistory = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const fixtures = await Fixture.find({
      dataEnteredBy: req.user._id
    })
      .populate('homeTeam awayTeam league', 'name')
      .sort({ dataEnteredAt: -1 })
      .limit(parseInt(limit));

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
 * @desc    Get team players for event entry
 * @route   GET /api/data-clerk/teams/:teamId/players
 * @access  Private (DATA_CLERK+)
 */
exports.getTeamPlayers = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findById(teamId).select('name players');
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    res.status(200).json({
      success: true,
      data: team
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
