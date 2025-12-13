const League = require('../models/League');
const Season = require('../models/Season');
const Division = require('../models/Division');
const Team = require('../models/Team');
const Fixture = require('../models/Fixture');
const Standing = require('../models/Standing');
const User = require('../models/User');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get league manager dashboard overview
 * @route   GET /api/league-manager/:leagueId/dashboard
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.getDashboardOverview = async (req, res) => {
  try {
    const { leagueId } = req.params;

    const league = await League.findById(leagueId);
    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    // Get current season
    const currentSeason = await Season.findOne({ 
      league: leagueId, 
      status: 'active' 
    });

    // Upcoming fixtures (next 7 days)
    const upcomingFixtures = await Fixture.find({
      league: leagueId,
      status: 'scheduled',
      scheduledDate: {
        $gte: new Date(),
        $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    })
      .populate('homeTeam awayTeam division referee', 'name shortName')
      .sort({ scheduledDate: 1 })
      .limit(10);

    // Pending actions
    const pendingReschedules = await Fixture.countDocuments({
      league: leagueId,
      status: 'postponed'
    });

    const fixturesNeedingReferees = await Fixture.countDocuments({
      league: leagueId,
      status: 'scheduled',
      referee: null,
      scheduledDate: { $gte: new Date() }
    });

    const unverifiedResults = await Fixture.countDocuments({
      league: leagueId,
      status: 'completed',
      'result.verified': false
    });

    // Recent activity
    const recentActivity = await AuditLog.find({
      entityType: { $in: ['fixture', 'team', 'standing'] },
      'metadata.leagueId': leagueId
    })
      .sort({ timestamp: -1 })
      .limit(15)
      .populate('user', 'name');

    res.status(200).json({
      success: true,
      data: {
        league,
        currentSeason,
        upcomingFixtures,
        pendingActions: {
          reschedules: pendingReschedules,
          needsReferee: fixturesNeedingReferees,
          unverifiedResults: unverifiedResults
        },
        recentActivity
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
 * @desc    Reschedule a fixture
 * @route   PUT /api/league-manager/fixtures/:fixtureId/reschedule
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.rescheduleFixture = async (req, res) => {
  try {
    const { fixtureId } = req.params;
    const { newDate, reason, venue } = req.body;

    const fixture = await Fixture.findById(fixtureId)
      .populate('homeTeam awayTeam');

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    // Store old date for notification
    const oldDate = fixture.scheduledDate;

    // Update fixture
    fixture.scheduledDate = new Date(newDate);
    if (venue) fixture.venue = venue;
    fixture.status = 'scheduled';
    
    if (!fixture.rescheduleHistory) {
      fixture.rescheduleHistory = [];
    }
    
    fixture.rescheduleHistory.push({
      oldDate,
      newDate: new Date(newDate),
      reason,
      rescheduledBy: req.user._id,
      rescheduledAt: new Date()
    });

    await fixture.save();

    // Send notifications to teams and referee
    const notificationRecipients = [
      fixture.homeTeam.manager,
      fixture.awayTeam.manager
    ];
    
    if (fixture.referee) {
      notificationRecipients.push(fixture.referee);
    }

    await Promise.all(notificationRecipients.filter(Boolean).map(userId =>
      Notification.create({
        user: userId,
        type: 'fixture_rescheduled',
        title: 'Fixture Rescheduled',
        message: `${fixture.homeTeam.name} vs ${fixture.awayTeam.name} has been rescheduled to ${new Date(newDate).toLocaleString()}. Reason: ${reason}`,
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixture._id
        },
        priority: 'high'
      })
    ));

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'fixture_rescheduled',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Fixture rescheduled from ${oldDate.toLocaleString()} to ${new Date(newDate).toLocaleString()}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      metadata: {
        leagueId: fixture.league,
        reason,
        oldDate,
        newDate
      },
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
 * @desc    Get venues for league
 * @route   GET /api/league-manager/:leagueId/venues
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.getVenues = async (req, res) => {
  try {
    const { leagueId } = req.params;

    // Get unique venues from fixtures
    const venues = await Fixture.aggregate([
      { $match: { league: leagueId } },
      { $group: { _id: '$venue', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get teams with home venues
    const teams = await Team.find({ league: leagueId })
      .select('name homeVenue');

    res.status(200).json({
      success: true,
      data: {
        venues: venues.map(v => ({ name: v._id, fixtureCount: v.count })),
        teamVenues: teams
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
 * @desc    Send communication to teams
 * @route   POST /api/league-manager/:leagueId/communications
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.sendCommunication = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { recipients, subject, message, priority } = req.body;

    let recipientUsers = [];

    // Determine recipients
    if (recipients === 'all') {
      const teams = await Team.find({ league: leagueId }).populate('manager');
      recipientUsers = teams.map(t => t.manager).filter(Boolean);
    } else if (recipients === 'teams') {
      const teamIds = req.body.teamIds || [];
      const teams = await Team.find({ 
        _id: { $in: teamIds },
        league: leagueId 
      }).populate('manager');
      recipientUsers = teams.map(t => t.manager).filter(Boolean);
    } else if (recipients === 'referees') {
      recipientUsers = await User.find({
        role: 30,
        'leagues.league': leagueId
      });
    }

    // Create notifications
    await Promise.all(recipientUsers.map(user =>
      Notification.create({
        user: user._id,
        type: 'league_communication',
        title: subject,
        message,
        priority: priority || 'normal',
        relatedEntity: {
          entityType: 'league',
          entityId: leagueId
        }
      })
    ));

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'communication_sent',
      entityType: 'league',
      entityId: leagueId,
      description: `Communication sent to ${recipientUsers.length} recipients: ${subject}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      metadata: {
        recipients,
        recipientCount: recipientUsers.length,
        subject
      },
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: {
        recipientCount: recipientUsers.length,
        message: 'Communication sent successfully'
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
 * @desc    Get match day operations
 * @route   GET /api/league-manager/:leagueId/matchday
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.getMatchDayOperations = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { date } = req.query;

    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const fixtures = await Fixture.find({
      league: leagueId,
      scheduledDate: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    })
      .populate('homeTeam awayTeam division referee', 'name shortName email phone')
      .sort({ scheduledDate: 1 });

    // Check readiness for each fixture
    const fixturesWithStatus = fixtures.map(fixture => {
      const checks = {
        hasReferee: !!fixture.referee,
        hasVenue: !!fixture.venue,
        teamsConfirmed: true, // Could add confirmation logic
        lineupSubmitted: false // Could check MatchLineup model
      };

      const readyCount = Object.values(checks).filter(Boolean).length;
      const totalChecks = Object.keys(checks).length;

      return {
        ...fixture.toObject(),
        readiness: {
          checks,
          percentage: (readyCount / totalChecks) * 100,
          ready: readyCount === totalChecks
        }
      };
    });

    res.status(200).json({
      success: true,
      data: {
        date: targetDate,
        fixtures: fixturesWithStatus,
        summary: {
          total: fixtures.length,
          ready: fixturesWithStatus.filter(f => f.readiness.ready).length,
          needsAttention: fixturesWithStatus.filter(f => !f.readiness.ready).length
        }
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
 * @desc    Update standings manually
 * @route   PUT /api/league-manager/standings/:standingId
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.updateStandings = async (req, res) => {
  try {
    const { standingId } = req.params;
    const updates = req.body;

    const standing = await Standing.findById(standingId);
    if (!standing) {
      return res.status(404).json({
        success: false,
        error: 'Standing not found'
      });
    }

    // Store old values for audit
    const oldValues = {
      points: standing.points,
      goalsFor: standing.goalsFor,
      goalsAgainst: standing.goalsAgainst
    };

    // Update allowed fields
    const allowedFields = [
      'played', 'won', 'drawn', 'lost',
      'goalsFor', 'goalsAgainst', 'points',
      'deductions'
    ];

    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        standing[field] = updates[field];
      }
    });

    // Recalculate goal difference
    standing.goalDifference = standing.goalsFor - standing.goalsAgainst;

    await standing.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'standing_updated',
      entityType: 'standing',
      entityId: standing._id,
      description: 'Standing manually updated',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      metadata: {
        teamId: standing.team,
        oldValues,
        newValues: updates
      },
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: standing
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Create dispute
 * @route   POST /api/league-manager/:leagueId/disputes
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.createDispute = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { fixtureId, type, description, reportedBy } = req.body;

    const fixture = await Fixture.findById(fixtureId);
    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    // Add dispute to fixture
    if (!fixture.disputes) {
      fixture.disputes = [];
    }

    const dispute = {
      type,
      description,
      reportedBy,
      reportedAt: new Date(),
      status: 'pending',
      resolution: null
    };

    fixture.disputes.push(dispute);
    await fixture.save();

    // Create notification for league admin
    const leagueAdmins = await User.find({
      role: { $gte: 60 },
      'leagues.league': leagueId
    });

    await Promise.all(leagueAdmins.map(admin =>
      Notification.create({
        user: admin._id,
        type: 'dispute_created',
        title: 'New Dispute Reported',
        message: `A ${type} dispute has been reported for fixture ${fixture._id}`,
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixture._id
        },
        priority: 'high'
      })
    ));

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'dispute_created',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Dispute created: ${type}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      metadata: {
        leagueId,
        disputeType: type
      },
      status: 'success'
    });

    res.status(201).json({
      success: true,
      data: dispute
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get disputes for league
 * @route   GET /api/league-manager/:leagueId/disputes
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.getDisputes = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { status } = req.query;

    const query = { league: leagueId, disputes: { $exists: true, $ne: [] } };

    const fixtures = await Fixture.find(query)
      .populate('homeTeam awayTeam', 'name')
      .sort({ 'disputes.reportedAt': -1 });

    let allDisputes = [];
    fixtures.forEach(fixture => {
      fixture.disputes.forEach(dispute => {
        allDisputes.push({
          ...dispute.toObject(),
          fixtureId: fixture._id,
          homeTeam: fixture.homeTeam,
          awayTeam: fixture.awayTeam,
          fixtureDate: fixture.scheduledDate
        });
      });
    });

    // Filter by status if provided
    if (status) {
      allDisputes = allDisputes.filter(d => d.status === status);
    }

    res.status(200).json({
      success: true,
      data: allDisputes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Resolve dispute
 * @route   PUT /api/league-manager/disputes/:fixtureId/:disputeId
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.resolveDispute = async (req, res) => {
  try {
    const { fixtureId, disputeId } = req.params;
    const { resolution, status } = req.body;

    const fixture = await Fixture.findById(fixtureId);
    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    const dispute = fixture.disputes.id(disputeId);
    if (!dispute) {
      return res.status(404).json({
        success: false,
        error: 'Dispute not found'
      });
    }

    dispute.status = status || 'resolved';
    dispute.resolution = resolution;
    dispute.resolvedBy = req.user._id;
    dispute.resolvedAt = new Date();

    await fixture.save();

    // Notify reporter
    if (dispute.reportedBy) {
      await Notification.create({
        user: dispute.reportedBy,
        type: 'dispute_resolved',
        title: 'Dispute Resolved',
        message: `Your dispute has been ${status}. Resolution: ${resolution}`,
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixture._id
        },
        priority: 'normal'
      });
    }

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'dispute_resolved',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Dispute ${status}: ${dispute.type}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      metadata: {
        disputeId,
        resolution
      },
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: dispute
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get operational reports
 * @route   GET /api/league-manager/:leagueId/reports/operational
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.getOperationalReports = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const query = { league: leagueId };
    if (Object.keys(dateFilter).length > 0) {
      query.scheduledDate = dateFilter;
    }

    // Fixture completion rate
    const totalFixtures = await Fixture.countDocuments(query);
    const completedFixtures = await Fixture.countDocuments({
      ...query,
      status: 'completed'
    });
    const postponedFixtures = await Fixture.countDocuments({
      ...query,
      status: 'postponed'
    });

    // Referee assignment rate
    const fixturesWithReferee = await Fixture.countDocuments({
      ...query,
      referee: { $ne: null }
    });

    // Result verification rate
    const verifiedResults = await Fixture.countDocuments({
      ...query,
      status: 'completed',
      'result.verified': true
    });

    // Disputes
    const fixtures = await Fixture.find(query);
    let totalDisputes = 0;
    let resolvedDisputes = 0;
    
    fixtures.forEach(fixture => {
      if (fixture.disputes && fixture.disputes.length > 0) {
        totalDisputes += fixture.disputes.length;
        resolvedDisputes += fixture.disputes.filter(d => d.status === 'resolved').length;
      }
    });

    // Communications sent
    const communicationsSent = await AuditLog.countDocuments({
      action: 'communication_sent',
      'metadata.leagueId': leagueId,
      ...(Object.keys(dateFilter).length > 0 && { timestamp: dateFilter })
    });

    const report = {
      period: {
        startDate: startDate || 'All time',
        endDate: endDate || 'Present'
      },
      fixtures: {
        total: totalFixtures,
        completed: completedFixtures,
        postponed: postponedFixtures,
        completionRate: totalFixtures > 0 ? ((completedFixtures / totalFixtures) * 100).toFixed(2) : 0
      },
      referees: {
        assignmentRate: totalFixtures > 0 ? ((fixturesWithReferee / totalFixtures) * 100).toFixed(2) : 0,
        assigned: fixturesWithReferee,
        unassigned: totalFixtures - fixturesWithReferee
      },
      results: {
        verificationRate: completedFixtures > 0 ? ((verifiedResults / completedFixtures) * 100).toFixed(2) : 0,
        verified: verifiedResults,
        pending: completedFixtures - verifiedResults
      },
      disputes: {
        total: totalDisputes,
        resolved: resolvedDisputes,
        pending: totalDisputes - resolvedDisputes,
        resolutionRate: totalDisputes > 0 ? ((resolvedDisputes / totalDisputes) * 100).toFixed(2) : 0
      },
      communications: {
        sent: communicationsSent
      }
    };

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
