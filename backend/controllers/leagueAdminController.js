const League = require('../models/League');
const Season = require('../models/Season');
const Division = require('../models/Division');
const Team = require('../models/Team');
const Fixture = require('../models/Fixture');
const Standing = require('../models/Standing');
const User = require('../models/User');
const RefereeProfile = require('../models/RefereeProfile');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get league overview and statistics
 * @route   GET /api/league-admin/:leagueId/overview
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.getLeagueOverview = async (req, res) => {
  try {
    const { leagueId } = req.params;

    const league = await League.findById(leagueId);
    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    // Get seasons
    const seasons = await Season.find({ league: leagueId })
      .sort({ startDate: -1 })
      .limit(5);

    const currentSeason = seasons.find(s => s.status === 'active');

    // Get divisions
    const divisions = await Division.find({ 
      league: leagueId,
      season: currentSeason?._id 
    });

    // Get teams
    const teams = await Team.find({ league: leagueId });

    // Get fixtures
    const totalFixtures = await Fixture.countDocuments({ league: leagueId });
    const completedFixtures = await Fixture.countDocuments({ 
      league: leagueId, 
      status: 'completed' 
    });
    const upcomingFixtures = await Fixture.countDocuments({ 
      league: leagueId, 
      status: 'scheduled',
      scheduledDate: { $gte: new Date() }
    });

    // Get referees
    const referees = await User.find({ 
      role: 30, // REFEREE
      'leagues.league': leagueId 
    });

    // Recent activity
    const recentActivity = await AuditLog.find({
      entityType: { $in: ['league', 'season', 'division', 'team', 'fixture'] },
      $or: [
        { entityId: leagueId },
        { 'metadata.leagueId': leagueId }
      ]
    })
      .sort({ timestamp: -1 })
      .limit(10)
      .populate('user', 'name');

    // Statistics
    const stats = {
      teams: {
        total: teams.length,
        active: teams.filter(t => t.isActive).length
      },
      divisions: {
        total: divisions.length
      },
      fixtures: {
        total: totalFixtures,
        completed: completedFixtures,
        upcoming: upcomingFixtures,
        completionRate: totalFixtures > 0 ? ((completedFixtures / totalFixtures) * 100).toFixed(2) : 0
      },
      referees: {
        total: referees.length,
        active: referees.filter(r => r.isActive).length
      },
      seasons: {
        total: seasons.length,
        current: currentSeason ? 1 : 0
      }
    };

    res.status(200).json({
      success: true,
      data: {
        league,
        currentSeason,
        stats,
        recentSeasons: seasons,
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
 * @desc    Get league teams with filters
 * @route   GET /api/league-admin/:leagueId/teams
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.getLeagueTeams = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { divisionId, status, search, page = 1, limit = 20 } = req.query;

    const query = { league: leagueId };
    
    if (divisionId) query.division = divisionId;
    if (status) query.isActive = status === 'active';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { shortName: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const teams = await Team.find(query)
      .populate('division', 'name')
      .populate('manager', 'name email')
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Team.countDocuments(query);

    res.status(200).json({
      success: true,
      data: teams,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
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
 * @desc    Get league referees
 * @route   GET /api/league-admin/:leagueId/referees
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.getLeagueReferees = async (req, res) => {
  try {
    const { leagueId } = req.params;

    const referees = await User.find({ 
      role: 30,
      'leagues.league': leagueId 
    }).select('name email phone isActive');

    const refereeProfiles = await RefereeProfile.find({
      user: { $in: referees.map(r => r._id) }
    }).populate('user', 'name email');

    // Get assignment counts
    const assignmentCounts = await Fixture.aggregate([
      { 
        $match: { 
          league: leagueId,
          referee: { $in: referees.map(r => r._id) }
        }
      },
      {
        $group: {
          _id: '$referee',
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          }
        }
      }
    ]);

    const refereesWithStats = refereeProfiles.map(profile => {
      const assignments = assignmentCounts.find(
        a => a._id.toString() === profile.user._id.toString()
      );

      return {
        ...profile.toObject(),
        assignments: {
          total: assignments?.total || 0,
          completed: assignments?.completed || 0
        }
      };
    });

    res.status(200).json({
      success: true,
      data: refereesWithStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get league financial summary
 * @route   GET /api/league-admin/:leagueId/financial
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.getLeagueFinancial = async (req, res) => {
  try {
    const { leagueId } = req.params;

    // In a real application, this would come from a Financial/Transaction model
    const financial = {
      revenue: {
        registrationFees: 15000,
        sponsorships: 50000,
        ticketSales: 25000,
        merchandise: 8000,
        total: 98000
      },
      expenses: {
        venueCosts: 20000,
        refereePayments: 12000,
        equipment: 5000,
        marketing: 8000,
        administration: 10000,
        total: 55000
      },
      balance: 43000,
      transactions: [
        {
          id: '1',
          date: new Date('2025-12-01'),
          type: 'income',
          category: 'Registration Fee',
          amount: 500,
          description: 'Team registration - Team A'
        },
        {
          id: '2',
          date: new Date('2025-12-02'),
          type: 'expense',
          category: 'Referee Payment',
          amount: 150,
          description: 'Match referee - John Doe'
        }
      ]
    };

    res.status(200).json({
      success: true,
      data: financial
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get league reports and analytics
 * @route   GET /api/league-admin/:leagueId/reports
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.getLeagueReports = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { reportType = 'overview' } = req.query;

    const league = await League.findById(leagueId);
    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    let reportData = {};

    switch (reportType) {
      case 'overview':
        // Team performance
        const standings = await Standing.find({ league: leagueId })
          .populate('team', 'name')
          .sort({ points: -1, goalDifference: -1 })
          .limit(10);

        // Top scorers
        const topScorers = await Fixture.aggregate([
          { $match: { league: leagueId, status: 'completed' } },
          { $unwind: '$events' },
          { 
            $match: { 
              'events.type': { $in: ['goal', 'penalty_goal'] }
            }
          },
          {
            $group: {
              _id: '$events.player',
              goals: { $sum: 1 }
            }
          },
          { $sort: { goals: -1 } },
          { $limit: 10 }
        ]);

        // Match statistics
        const matchStats = await Fixture.aggregate([
          { $match: { league: leagueId, status: 'completed' } },
          {
            $group: {
              _id: null,
              totalMatches: { $sum: 1 },
              totalGoals: { 
                $sum: { $add: ['$result.homeScore', '$result.awayScore'] }
              },
              avgGoalsPerMatch: {
                $avg: { $add: ['$result.homeScore', '$result.awayScore'] }
              }
            }
          }
        ]);

        reportData = {
          standings: standings.slice(0, 5),
          topScorers: topScorers.slice(0, 5),
          matchStats: matchStats[0] || {}
        };
        break;

      case 'attendance':
        const attendanceData = await Fixture.aggregate([
          { $match: { league: leagueId, status: 'completed', attendance: { $exists: true } } },
          {
            $group: {
              _id: null,
              totalAttendance: { $sum: '$attendance' },
              avgAttendance: { $avg: '$attendance' },
              maxAttendance: { $max: '$attendance' },
              matches: { $sum: 1 }
            }
          }
        ]);

        reportData = attendanceData[0] || {};
        break;

      case 'disciplinary':
        const disciplinaryData = await Fixture.aggregate([
          { $match: { league: leagueId, status: 'completed' } },
          { $unwind: '$events' },
          {
            $match: {
              'events.type': { $in: ['yellow_card', 'red_card'] }
            }
          },
          {
            $group: {
              _id: '$events.type',
              count: { $sum: 1 }
            }
          }
        ]);

        reportData = {
          yellowCards: disciplinaryData.find(d => d._id === 'yellow_card')?.count || 0,
          redCards: disciplinaryData.find(d => d._id === 'red_card')?.count || 0
        };
        break;

      default:
        reportData = { message: 'Report type not implemented' };
    }

    res.status(200).json({
      success: true,
      data: {
        league,
        reportType,
        data: reportData,
        generatedAt: new Date()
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
 * @desc    Update league settings
 * @route   PUT /api/league-admin/:leagueId/settings
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.updateLeagueSettings = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const updates = req.body;

    const league = await League.findById(leagueId);
    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    // Update allowed fields
    const allowedUpdates = [
      'name',
      'description',
      'country',
      'logo',
      'settings',
      'rules',
      'contactEmail',
      'website'
    ];

    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        league[field] = updates[field];
      }
    });

    await league.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'league_settings_updated',
      entityType: 'league',
      entityId: league._id,
      description: 'League settings updated',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: league
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Assign referee to league
 * @route   POST /api/league-admin/:leagueId/referees/assign
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.assignRefereeToLeague = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { refereeId, divisions } = req.body;

    const referee = await User.findById(refereeId);
    if (!referee || referee.role !== 30) {
      return res.status(400).json({
        success: false,
        error: 'Invalid referee'
      });
    }

    // Add league to referee's leagues
    const leagueEntry = referee.leagues.find(
      l => l.league.toString() === leagueId
    );

    if (leagueEntry) {
      leagueEntry.divisions = divisions || [];
    } else {
      referee.leagues.push({
        league: leagueId,
        divisions: divisions || []
      });
    }

    await referee.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'referee_assigned_to_league',
      entityType: 'league',
      entityId: leagueId,
      description: `Referee ${referee.name} assigned to league`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: referee
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get league schedule configuration
 * @route   GET /api/league-admin/:leagueId/schedule
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.getLeagueSchedule = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { seasonId } = req.query;

    const query = { league: leagueId };
    if (seasonId) query.season = seasonId;

    const fixtures = await Fixture.find(query)
      .populate('homeTeam', 'name shortName')
      .populate('awayTeam', 'name shortName')
      .populate('division', 'name')
      .populate('referee', 'name')
      .sort({ scheduledDate: 1 });

    // Group by division
    const byDivision = fixtures.reduce((acc, fixture) => {
      const divisionId = fixture.division?._id.toString() || 'unassigned';
      if (!acc[divisionId]) {
        acc[divisionId] = {
          division: fixture.division,
          fixtures: []
        };
      }
      acc[divisionId].fixtures.push(fixture);
      return acc;
    }, {});

    // Group by round
    const byRound = fixtures.reduce((acc, fixture) => {
      const round = fixture.round || 1;
      if (!acc[round]) {
        acc[round] = [];
      }
      acc[round].push(fixture);
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      data: {
        total: fixtures.length,
        byDivision: Object.values(byDivision),
        byRound,
        fixtures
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
 * @desc    Get league data clerks
 * @route   GET /api/league-admin/:leagueId/clerks
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.getLeagueDataClerks = async (req, res) => {
  try {
    const { leagueId } = req.params;

    const clerks = await User.find({
      role: 20, // DATA_CLERK
      'leagues.league': leagueId
    }).select('name email phone leagues');

    res.status(200).json({
      success: true,
      data: clerks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Assign data clerk to league
 * @route   POST /api/league-admin/:leagueId/clerks/assign
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.assignDataClerkToLeague = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { clerkId } = req.body;

    const clerk = await User.findById(clerkId);
    if (!clerk || clerk.role !== 20) {
      return res.status(400).json({
        success: false,
        error: 'Invalid data clerk'
      });
    }

    // Add league to clerk's leagues
    const leagueEntry = clerk.leagues.find(
      l => l.league.toString() === leagueId
    );

    if (!leagueEntry) {
      clerk.leagues.push({
        league: leagueId,
        role: 20
      });
      await clerk.save();
    }

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'clerk_assigned_to_league',
      entityType: 'league',
      entityId: leagueId,
      description: `Data Clerk ${clerk.name} assigned to league`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: clerk
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Search users (for assigning roles)
 * @route   GET /api/league-admin/users/search
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.searchUsers = async (req, res) => {
  try {
    const { q, role } = req.query;
    
    const query = {};
    
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ];
    }
    
    if (role) {
      query.role = role;
    }

    const users = await User.find(query)
      .select('name email role')
      .limit(20);

    res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};
