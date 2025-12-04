const Team = require('../models/Team');
const League = require('../models/League');
const Division = require('../models/Division');
const Fixture = require('../models/Fixture');
const Standing = require('../models/Standing');
const AuditLog = require('../models/AuditLog');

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
    
    // If no manager specified, use creator as manager
    if (!req.body.manager) {
      req.body.manager = req.user._id;
    }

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

    // Check if team has fixtures
    const fixturesCount = await Fixture.countDocuments({
      $or: [{ homeTeam: team._id }, { awayTeam: team._id }]
    });

    if (fixturesCount > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete team with existing fixtures'
      });
    }

    // Delete associated standings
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

    // Check if team is full
    if (team.players.length >= team.maxPlayers) {
      return res.status(400).json({
        success: false,
        error: `Team is full (max ${team.maxPlayers} players)`
      });
    }

    // Add player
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

    // Update player fields
    Object.assign(player, req.body);
    await team.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'player_updated',
      entityType: 'team',
      entityId: team._id,
      description: `Player updated: ${player.firstName} ${player.lastName}`,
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

    // Get fixtures
    const homeFixtures = await Fixture.find({ 
      homeTeam: team._id, 
      status: 'completed' 
    });
    const awayFixtures = await Fixture.find({ 
      awayTeam: team._id, 
      status: 'completed' 
    });

    // Calculate statistics
    let wins = 0, draws = 0, losses = 0;
    let goalsFor = 0, goalsAgainst = 0;

    homeFixtures.forEach(fixture => {
      goalsFor += fixture.result.homeScore;
      goalsAgainst += fixture.result.awayScore;
      if (fixture.result.winner === 'home') wins++;
      else if (fixture.result.winner === 'draw') draws++;
      else losses++;
    });

    awayFixtures.forEach(fixture => {
      goalsFor += fixture.result.awayScore;
      goalsAgainst += fixture.result.homeScore;
      if (fixture.result.winner === 'away') wins++;
      else if (fixture.result.winner === 'draw') draws++;
      else losses++;
    });

    const stats = {
      played: homeFixtures.length + awayFixtures.length,
      wins,
      draws,
      losses,
      goalsFor,
      goalsAgainst,
      goalDifference: goalsFor - goalsAgainst,
      homeGames: homeFixtures.length,
      awayGames: awayFixtures.length,
      activePlayers: team.players.filter(p => p.status === 'active').length,
      totalPlayers: team.players.length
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
    const { status } = req.query;
    
    const query = {
      $or: [
        { homeTeam: req.params.id },
        { awayTeam: req.params.id }
      ]
    };

    if (status) query.status = status;

    const fixtures = await Fixture.find(query)
      .populate('homeTeam', 'name shortName logo')
      .populate('awayTeam', 'name shortName logo')
      .populate('division', 'name')
      .sort({ scheduledDate: -1 });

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
