const mongoose = require('mongoose');
const Team = require('../models/Team');
const Fixture = require('../models/Fixture');
const User = require('../models/User');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get team manager dashboard overview
 * @route   GET /api/team-manager/:teamId/dashboard
 * @access  Private (TEAM_MANAGER+)
 */
exports.getDashboardOverview = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findById(teamId)
      .populate('league division manager', 'name');

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Verify ownership
    const managerId = team.manager?._id || team.manager;
    if (managerId.toString() !== req.user._id.toString() && req.user.role < 40) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this team'
      });
    }

    // Upcoming fixtures
    const upcomingFixtures = await Fixture.find({
      $or: [{ homeTeam: teamId }, { awayTeam: teamId }],
      status: 'scheduled',
      scheduledDate: { $gte: new Date() }
    })
      .populate('homeTeam awayTeam referee', 'name')
      .sort({ scheduledDate: 1 })
      .limit(5);

    // Recent results
    const recentResults = await Fixture.find({
      $or: [{ homeTeam: teamId }, { awayTeam: teamId }],
      status: 'completed'
    })
      .populate('homeTeam awayTeam', 'name')
      .sort({ scheduledDate: -1 })
      .limit(5);

    // Team statistics
    const totalFixtures = await Fixture.countDocuments({
      $or: [{ homeTeam: teamId }, { awayTeam: teamId }],
      status: 'completed'
    });

    // Calculate wins using aggregation for better performance and correctness
    const winStats = await Fixture.aggregate([
      {
        $match: {
          status: 'completed',
          $or: [
            { homeTeam: new mongoose.Types.ObjectId(teamId) },
            { awayTeam: new mongoose.Types.ObjectId(teamId) }
          ]
        }
      },
      {
        $project: {
          isWin: {
            $cond: {
              if: { $eq: ['$homeTeam', new mongoose.Types.ObjectId(teamId)] },
              then: { $gt: ['$result.homeScore', '$result.awayScore'] },
              else: { $gt: ['$result.awayScore', '$result.homeScore'] }
            }
          }
        }
      },
      {
        $match: { isWin: true }
      },
      {
        $count: 'count'
      }
    ]);

    const wins = winStats.length > 0 ? winStats[0].count : 0;

    // Roster statistics
    const rosterStats = {
      total: team.players?.length || 0,
      active: team.players?.filter(p => p.status === 'active').length || 0,
      injured: team.players?.filter(p => p.status === 'injured').length || 0,
      suspended: team.players?.filter(p => p.status === 'suspended').length || 0
    };

    // Notifications
    const notifications = await Notification.find({
      user: req.user._id,
      read: false
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        team,
        upcomingFixtures,
        recentResults,
        statistics: {
          played: totalFixtures,
          wins,
          winRate: totalFixtures > 0 ? ((wins / totalFixtures) * 100).toFixed(2) : 0
        },
        rosterStats,
        notifications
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
 * @desc    Get team roster with statistics
 * @route   GET /api/team-manager/:teamId/roster
 * @access  Private (TEAM_MANAGER+)
 */
exports.getTeamRoster = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Verify ownership
    if (team.manager.toString() !== req.user._id.toString() && req.user.role < 40) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    // Get player statistics from fixtures
    const fixtures = await Fixture.find({
      $or: [{ homeTeam: teamId }, { awayTeam: teamId }],
      status: 'completed'
    });

    const playerStats = {};
    fixtures.forEach(fixture => {
      fixture.events?.forEach(event => {
        if (event.player) {
          const playerId = event.player.toString();
          if (!playerStats[playerId]) {
            playerStats[playerId] = {
              appearances: 0,
              goals: 0,
              assists: 0,
              yellowCards: 0,
              redCards: 0
            };
          }

          if (['goal', 'penalty_goal'].includes(event.type)) {
            playerStats[playerId].goals++;
          } else if (event.type === 'assist') {
            playerStats[playerId].assists++;
          } else if (event.type === 'yellow_card') {
            playerStats[playerId].yellowCards++;
          } else if (event.type === 'red_card') {
            playerStats[playerId].redCards++;
          }
        }
      });
    });

    // Enhance roster with statistics
    const rosterWithStats = team.players.map(player => ({
      ...player.toObject(),
      statistics: playerStats[player._id] || {
        appearances: 0,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0
      }
    }));

    res.status(200).json({
      success: true,
      data: rosterWithStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Add player to roster
 * @route   POST /api/team-manager/:teamId/roster
 * @access  Private (TEAM_MANAGER+)
 */
exports.addPlayer = async (req, res) => {
  try {
    const { teamId } = req.params;
    const playerData = req.body;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Verify ownership
    if (team.manager.toString() !== req.user._id.toString() && req.user.role < 40) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    // Check jersey number uniqueness
    const jerseyExists = team.players.some(p => p.jerseyNumber === playerData.jerseyNumber);
    if (jerseyExists) {
      return res.status(400).json({
        success: false,
        error: 'Jersey number already in use'
      });
    }

    team.players.push(playerData);
    await team.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'player_added',
      entityType: 'team',
      entityId: team._id,
      description: `Player ${playerData.firstName} ${playerData.lastName} added to roster`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(201).json({
      success: true,
      data: team.players[team.players.length - 1]
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Update player in roster
 * @route   PUT /api/team-manager/:teamId/roster/:playerId
 * @access  Private (TEAM_MANAGER+)
 */
exports.updatePlayer = async (req, res) => {
  try {
    const { teamId, playerId } = req.params;
    const updates = req.body;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Verify ownership
    if (team.manager.toString() !== req.user._id.toString() && req.user.role < 40) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    const player = team.players.id(playerId);
    if (!player) {
      return res.status(404).json({
        success: false,
        error: 'Player not found'
      });
    }

    // Check jersey number uniqueness if changing
    if (updates.jerseyNumber && updates.jerseyNumber !== player.jerseyNumber) {
      const jerseyExists = team.players.some(
        p => p._id.toString() !== playerId && p.jerseyNumber === updates.jerseyNumber
      );
      if (jerseyExists) {
        return res.status(400).json({
          success: false,
          error: 'Jersey number already in use'
        });
      }
    }

    Object.assign(player, updates);
    await team.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'player_updated',
      entityType: 'team',
      entityId: team._id,
      description: `Player ${player.firstName} ${player.lastName} updated`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: player
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Remove player from roster
 * @route   DELETE /api/team-manager/:teamId/roster/:playerId
 * @access  Private (TEAM_MANAGER+)
 */
exports.removePlayer = async (req, res) => {
  try {
    const { teamId, playerId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Verify ownership
    if (team.manager.toString() !== req.user._id.toString() && req.user.role < 40) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    const player = team.players.id(playerId);
    if (!player) {
      return res.status(404).json({
        success: false,
        error: 'Player not found'
      });
    }

    const playerName = `${player.firstName} ${player.lastName}`;
    team.players.pull(playerId);
    await team.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'player_removed',
      entityType: 'team',
      entityId: team._id,
      description: `Player ${playerName} removed from roster`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Player removed successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get team fixtures
 * @route   GET /api/team-manager/:teamId/fixtures
 * @access  Private (TEAM_MANAGER+)
 */
exports.getTeamFixtures = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { status, upcoming } = req.query;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    const query = {
      $or: [{ homeTeam: teamId }, { awayTeam: teamId }]
    };

    if (status) {
      query.status = status;
    }

    if (upcoming === 'true') {
      query.scheduledDate = { $gte: new Date() };
      query.status = 'scheduled';
    }

    const fixtures = await Fixture.find(query)
      .populate('homeTeam awayTeam division referee', 'name')
      .sort({ scheduledDate: upcoming === 'true' ? 1 : -1 });

    res.status(200).json({
      success: true,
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
 * @desc    Get team financials
 * @route   GET /api/team-manager/:teamId/financials
 * @access  Private (TEAM_MANAGER+)
 */
exports.getTeamFinancials = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Verify ownership
    if (team.manager.toString() !== req.user._id.toString() && req.user.role < 40) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    // Mock financial data - in production, this would come from a Financial model
    const financials = {
      budget: {
        total: 50000,
        allocated: 35000,
        remaining: 15000
      },
      expenses: {
        playerSalaries: 20000,
        equipment: 5000,
        travel: 4000,
        facilities: 3000,
        medical: 2000,
        other: 1000,
        total: 35000
      },
      revenue: {
        sponsorships: 15000,
        ticketSales: 8000,
        merchandise: 5000,
        donations: 2000,
        total: 30000
      },
      balance: -5000,
      transactions: [
        {
          id: '1',
          date: new Date('2025-12-01'),
          type: 'expense',
          category: 'Equipment',
          amount: 500,
          description: 'Training equipment purchase'
        },
        {
          id: '2',
          date: new Date('2025-12-02'),
          type: 'income',
          category: 'Sponsorship',
          amount: 1000,
          description: 'Monthly sponsorship payment'
        }
      ]
    };

    res.status(200).json({
      success: true,
      data: financials
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Send communication to league/referees
 * @route   POST /api/team-manager/:teamId/communications
 * @access  Private (TEAM_MANAGER+)
 */
exports.sendCommunication = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { recipient, subject, message, priority } = req.body;

    const team = await Team.findById(teamId).populate('league');
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Verify ownership
    if (team.manager.toString() !== req.user._id.toString() && req.user.role < 40) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    let recipientUsers = [];

    if (recipient === 'league') {
      // Find league managers/admins
      recipientUsers = await User.find({
        role: { $gte: 40 },
        'leagues.league': team.league._id
      });
    } else if (recipient === 'referee') {
      // Find upcoming fixture referee
      const upcomingFixture = await Fixture.findOne({
        $or: [{ homeTeam: teamId }, { awayTeam: teamId }],
        status: 'scheduled',
        scheduledDate: { $gte: new Date() },
        referee: { $ne: null }
      })
        .sort({ scheduledDate: 1 })
        .populate('referee');

      if (upcomingFixture && upcomingFixture.referee) {
        recipientUsers = [upcomingFixture.referee];
      }
    }

    // Create notifications
    await Promise.all(recipientUsers.map(user =>
      Notification.create({
        user: user._id,
        type: 'team_communication',
        title: subject,
        message: `From ${team.name}: ${message}`,
        priority: priority || 'normal',
        relatedEntity: {
          entityType: 'team',
          entityId: team._id
        }
      })
    ));

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'communication_sent',
      entityType: 'team',
      entityId: team._id,
      description: `Communication sent to ${recipient}: ${subject}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      metadata: {
        recipient,
        recipientCount: recipientUsers.length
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
 * @desc    Get/Update training schedule
 * @route   GET/PUT /api/team-manager/:teamId/training
 * @access  Private (TEAM_MANAGER+)
 */
exports.getTrainingSchedule = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Verify ownership
    if (team.manager.toString() !== req.user._id.toString() && req.user.role < 40) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    res.status(200).json({
      success: true,
      data: team.trainingSchedule || []
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.updateTrainingSchedule = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { schedule } = req.body;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Verify ownership
    if (team.manager.toString() !== req.user._id.toString() && req.user.role < 40) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    team.trainingSchedule = schedule;
    await team.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'training_schedule_updated',
      entityType: 'team',
      entityId: team._id,
      description: 'Training schedule updated',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: team.trainingSchedule
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get injury tracking
 * @route   GET /api/team-manager/:teamId/injuries
 * @access  Private (TEAM_MANAGER+)
 */
exports.getInjuries = async (req, res) => {
  try {
    const { teamId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Verify ownership
    if (team.manager.toString() !== req.user._id.toString() && req.user.role < 40) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    const injuredPlayers = team.players.filter(p => p.status === 'injured');

    res.status(200).json({
      success: true,
      data: injuredPlayers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
