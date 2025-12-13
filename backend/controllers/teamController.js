const Team = require('../models/Team');
const Division = require('../models/Division');
const Standing = require('../models/Standing');
const AuditLog = require('../models/AuditLog');
const { sendNotification } = require('../utils/notificationService');

/**
 * @desc    Get all teams
 * @route   GET /api/teams
 * @access  Public
 */
exports.getTeams = async (req, res) => {
  try {
    const { league, division, season, isActive, search } = req.query;
    
    const query = {};
    if (league) query.league = league;
    if (division) query.division = division;
    if (season) query.season = season;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { shortName: { $regex: search, $options: 'i' } }
      ];
    }

    const teams = await Team.find(query)
      .populate('manager', 'name email')
      .populate('league', 'name')
      .populate('division', 'name')
      .populate('season', 'name')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: teams.length,
      data: teams
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get single team
 * @route   GET /api/teams/:id
 * @access  Public
 */
exports.getTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('manager', 'name email phone')
      .populate('coaches.user', 'name email')
      .populate('league', 'name')
      .populate('division', 'name')
      .populate('season', 'name');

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

/**
 * @desc    Create team
 * @route   POST /api/teams
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.createTeam = async (req, res) => {
  try {
    req.body.createdBy = req.user._id;
    
    const team = await Team.create(req.body);

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'team_created',
      entityType: 'team',
      entityId: team._id,
      description: `Team created: ${team.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(201).json({
      success: true,
      data: team
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Update team
 * @route   PUT /api/teams/:id
 * @access  Private (TEAM_MANAGER+ own team, LEAGUE_MANAGER+ any team)
 */
exports.updateTeam = async (req, res) => {
  try {
    let team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    const oldData = team.toObject();
    team = await Team.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'team_updated',
      entityType: 'team',
      entityId: team._id,
      description: `Team updated: ${team.name}`,
      changes: {
        before: oldData,
        after: team.toObject()
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: team
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Delete team
 * @route   DELETE /api/teams/:id
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.deleteTeam = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Remove from division
    if (team.division) {
      await Division.findByIdAndUpdate(team.division, {
        $pull: { teams: team._id }
      });
    }

    // Delete standings
    await Standing.deleteMany({ team: team._id });

    await team.deleteOne();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'team_deleted',
      entityType: 'team',
      entityId: team._id,
      description: `Team deleted: ${team.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Team deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Add player to team
 * @route   POST /api/teams/:id/players
 * @access  Private (TEAM_MANAGER+)
 */
exports.addPlayer = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Check max players limit
    if (team.players.length >= team.maxPlayers) {
      return res.status(400).json({
        success: false,
        error: `Team is full (max ${team.maxPlayers} players)`
      });
    }

    team.players.push(req.body);
    await team.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'player_added',
      entityType: 'team',
      entityId: team._id,
      description: `Player added: ${req.body.firstName} ${req.body.lastName} to ${team.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    // Send notification
    await sendNotification(team.manager, {
      type: 'player_added',
      title: 'Player Added',
      message: `${req.body.firstName} ${req.body.lastName} has been added to ${team.name}`,
      relatedEntity: {
        entityType: 'team',
        entityId: team._id
      },
      priority: 'medium'
    });

    res.status(200).json({
      success: true,
      data: team
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Update player
 * @route   PUT /api/teams/:id/players/:playerId
 * @access  Private (TEAM_MANAGER+)
 */
exports.updatePlayer = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    const player = team.players.id(req.params.playerId);
    if (!player) {
      return res.status(404).json({
        success: false,
        error: 'Player not found'
      });
    }

    Object.assign(player, req.body);
    await team.save();

    res.status(200).json({
      success: true,
      data: team
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Remove player from team
 * @route   DELETE /api/teams/:id/players/:playerId
 * @access  Private (TEAM_MANAGER+)
 */
exports.removePlayer = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    const player = team.players.id(req.params.playerId);
    if (!player) {
      return res.status(404).json({
        success: false,
        error: 'Player not found'
      });
    }

    const playerName = `${player.firstName} ${player.lastName}`;
    player.deleteOne();
    await team.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'player_removed',
      entityType: 'team',
      entityId: team._id,
      description: `Player removed: ${playerName} from ${team.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: team
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get team roster
 * @route   GET /api/teams/:id/roster
 * @access  Public
 */
exports.getTeamRoster = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    const roster = {
      teamName: team.name,
      totalPlayers: team.players.length,
      activePlayers: team.players.filter(p => p.status === 'active').length,
      players: team.players.sort((a, b) => a.jerseyNumber - b.jerseyNumber)
    };

    res.status(200).json({
      success: true,
      data: roster
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get team statistics
 * @route   GET /api/teams/:id/stats
 * @access  Public
 */
exports.getTeamStats = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Get standings for this team
    const standing = await Standing.findOne({ 
      team: team._id,
      season: team.season 
    });

    const stats = {
      teamName: team.name,
      standing: standing || null,
      players: {
        total: team.players.length,
        active: team.players.filter(p => p.status === 'active').length,
        injured: team.players.filter(p => p.status === 'injured').length,
        suspended: team.players.filter(p => p.status === 'suspended').length
      }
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

/**
 * @desc    Get team fixtures
 * @route   GET /api/teams/:id/fixtures
 * @access  Public
 */
exports.getTeamFixtures = async (req, res) => {
  try {
    const Fixture = require('../models/Fixture');
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    const { status, upcoming } = req.query;
    const query = {
      $or: [
        { homeTeam: team._id },
        { awayTeam: team._id }
      ]
    };

    if (status) {
      query.status = status;
    }

    if (upcoming === 'true') {
      query.status = 'scheduled';
      query.dateTime = { $gte: new Date() };
    }

    const fixtures = await Fixture.find(query)
      .populate('homeTeam', 'name shortName logo')
      .populate('awayTeam', 'name shortName logo')
      .populate('venue', 'name')
      .sort({ dateTime: 1 });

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
