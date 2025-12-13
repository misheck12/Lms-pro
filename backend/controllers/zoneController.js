const Zone = require('../models/Zone');
const Division = require('../models/Division');
const Team = require('../models/Team');
const Standing = require('../models/Standing');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get all zones
 * @route   GET /api/zones
 * @access  Public
 */
exports.getZones = async (req, res) => {
  try {
    const { division, season, league, province, isActive } = req.query;

    const query = {};
    if (division) query.division = division;
    if (season) query.season = season;
    if (league) query.league = league;
    if (province) query.province = province;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const zones = await Zone.find(query)
      .populate('createdBy', 'name email')
      .populate('division', 'name')
      .populate('season', 'name')
      .populate('league', 'name')
      .populate('teams', 'name shortName logo')
      .populate('zoneWinner', 'name shortName logo')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: zones.length,
      data: zones
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get single zone
 * @route   GET /api/zones/:id
 * @access  Public
 */
exports.getZone = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('division', 'name level')
      .populate('season', 'name startDate endDate')
      .populate('league', 'name tier')
      .populate('teams', 'name shortName logo homeVenue')
      .populate('zoneWinner', 'name shortName logo');

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found'
      });
    }

    // Get standings for this zone
    const standings = await Standing.find({ 
      division: zone.division,
      team: { $in: zone.teams }
    })
      .populate('team', 'name shortName logo')
      .sort({ points: -1, goalDifference: -1, goalsFor: -1 });

    res.status(200).json({
      success: true,
      data: {
        ...zone.toObject(),
        standings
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
 * @desc    Create zone
 * @route   POST /api/zones
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.createZone = async (req, res) => {
  try {
    // Verify division exists
    const division = await Division.findById(req.body.division)
      .populate('season')
      .populate('league');
    
    if (!division) {
      return res.status(404).json({
        success: false,
        error: 'Division not found'
      });
    }

    // Set additional fields from division
    req.body.season = division.season._id;
    req.body.league = division.league._id;
    req.body.createdBy = req.user._id;

    // Ensure province is set
    if (!req.body.province && division.province) {
      req.body.province = division.province;
    }

    const zone = await Zone.create(req.body);

    // Update division zone count
    division.zoneCount = (division.zoneCount || 0) + 1;
    if (!division.hasZones) {
      division.hasZones = true;
    }
    await division.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'zone_created',
      entityType: 'zone',
      entityId: zone._id,
      description: `Zone created: ${zone.name} in division ${division.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(201).json({
      success: true,
      data: zone
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Update zone
 * @route   PUT /api/zones/:id
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.updateZone = async (req, res) => {
  try {
    let zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found'
      });
    }

    const oldData = zone.toObject();
    zone = await Zone.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'zone_updated',
      entityType: 'zone',
      entityId: zone._id,
      description: `Zone updated: ${zone.name}`,
      changes: {
        before: oldData,
        after: zone.toObject()
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: zone
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Delete zone
 * @route   DELETE /api/zones/:id
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.deleteZone = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found'
      });
    }

    // Check if zone has teams
    if (zone.teams.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete zone with assigned teams. Remove teams first.'
      });
    }

    // Update division zone count
    const division = await Division.findById(zone.division);
    if (division) {
      division.zoneCount = Math.max(0, (division.zoneCount || 1) - 1);
      if (division.zoneCount === 0) {
        division.hasZones = false;
      }
      await division.save();
    }

    await zone.deleteOne();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'zone_deleted',
      entityType: 'zone',
      entityId: zone._id,
      description: `Zone deleted: ${zone.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Zone deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Assign team to zone
 * @route   POST /api/zones/:id/teams
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.assignTeamToZone = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found'
      });
    }

    const { teamId } = req.body;

    // Verify team exists
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Check if team already in zone
    if (zone.teams.includes(teamId)) {
      return res.status(400).json({
        success: false,
        error: 'Team already in this zone'
      });
    }

    // Check max teams limit
    if (zone.teams.length >= zone.maxTeams) {
      return res.status(400).json({
        success: false,
        error: `Zone is full (max ${zone.maxTeams} teams)`
      });
    }

    // Check if team is already in another zone in the same division
    const existingZone = await Zone.findOne({
      division: zone.division,
      season: zone.season,
      teams: teamId,
      _id: { $ne: zone._id }
    });

    if (existingZone) {
      return res.status(400).json({
        success: false,
        error: `Team is already assigned to ${existingZone.name}. Remove from that zone first.`
      });
    }

    // Validate team province matches zone province (for provincial leagues)
    if (team.homeProvince && zone.province && team.homeProvince !== zone.province) {
      return res.status(400).json({
        success: false,
        error: `Team's home province (${team.homeProvince}) does not match zone province (${zone.province})`
      });
    }

    zone.teams.push(teamId);
    await zone.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'team_assigned_to_zone',
      entityType: 'zone',
      entityId: zone._id,
      description: `Team ${team.name} assigned to zone ${zone.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: zone
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Remove team from zone
 * @route   DELETE /api/zones/:id/teams/:teamId
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.removeTeamFromZone = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found'
      });
    }

    const team = await Team.findById(req.params.teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    // Check if team is in zone
    if (!zone.teams.includes(req.params.teamId)) {
      return res.status(400).json({
        success: false,
        error: 'Team is not in this zone'
      });
    }

    zone.teams = zone.teams.filter(
      t => t.toString() !== req.params.teamId
    );

    // Clear zone winner if this team was the winner
    if (zone.zoneWinner && zone.zoneWinner.toString() === req.params.teamId) {
      zone.zoneWinner = null;
    }

    await zone.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'team_removed_from_zone',
      entityType: 'zone',
      entityId: zone._id,
      description: `Team ${team.name} removed from zone ${zone.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: zone
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get zone standings
 * @route   GET /api/zones/:id/standings
 * @access  Public
 */
exports.getZoneStandings = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found'
      });
    }

    // Get standings for teams in this zone
    const standings = await Standing.find({
      division: zone.division,
      season: zone.season,
      team: { $in: zone.teams }
    })
      .populate('team', 'name shortName logo')
      .sort({ points: -1, goalDifference: -1, goalsFor: -1 });

    res.status(200).json({
      success: true,
      data: {
        zone: {
          _id: zone._id,
          name: zone.name,
          code: zone.code
        },
        standings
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
 * @desc    Calculate and set zone winner
 * @route   POST /api/zones/:id/calculate-winner
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.calculateZoneWinner = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found'
      });
    }

    // Get standings for teams in this zone
    const standings = await Standing.find({
      division: zone.division,
      season: zone.season,
      team: { $in: zone.teams }
    })
      .populate('team', 'name shortName logo')
      .sort({ points: -1, goalDifference: -1, goalsFor: -1 });

    if (standings.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No standings found for this zone'
      });
    }

    // The top team is the zone winner
    const winner = standings[0];
    zone.zoneWinner = winner.team._id;
    await zone.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'zone_winner_calculated',
      entityType: 'zone',
      entityId: zone._id,
      description: `Zone winner calculated: ${winner.team.name} won ${zone.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: {
        zone,
        winner: winner.team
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
 * @desc    Set zone winner manually
 * @route   PUT /api/zones/:id/winner
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.setZoneWinner = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found'
      });
    }

    const { teamId } = req.body;

    // Verify team exists and is in this zone
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({
        success: false,
        error: 'Team not found'
      });
    }

    if (!zone.teams.includes(teamId)) {
      return res.status(400).json({
        success: false,
        error: 'Team is not in this zone'
      });
    }

    zone.zoneWinner = teamId;
    await zone.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'zone_winner_set',
      entityType: 'zone',
      entityId: zone._id,
      description: `Zone winner manually set: ${team.name} for ${zone.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: zone
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};


/**
 * @desc    Get zone standings
 * @route   GET /api/zones/:id/standings
 * @access  Public
 */
exports.getZoneStandings = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found'
      });
    }

    // Get standings for teams in this zone
    const standings = await Standing.find({
      division: zone.division,
      season: zone.season,
      team: { $in: zone.teams }
    })
      .populate('team', 'name shortName logo homeProvince')
      .sort({ points: -1, goalDifference: -1, goalsFor: -1 });

    // Add position numbers
    const standingsWithPosition = standings.map((standing, index) => ({
      ...standing.toObject(),
      position: index + 1
    }));

    res.status(200).json({
      success: true,
      count: standings.length,
      data: standingsWithPosition
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Calculate and identify zone winner
 * @route   POST /api/zones/:id/calculate-winner
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.calculateZoneWinner = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found'
      });
    }

    // Get standings for teams in this zone
    const standings = await Standing.find({
      division: zone.division,
      season: zone.season,
      team: { $in: zone.teams }
    })
      .populate('team', 'name shortName logo')
      .sort({ points: -1, goalDifference: -1, goalsFor: -1 });

    if (standings.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No standings found for teams in this zone'
      });
    }

    // The top team is the zone winner
    const winner = standings[0];
    zone.zoneWinner = winner.team._id;
    await zone.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'zone_winner_calculated',
      entityType: 'zone',
      entityId: zone._id,
      description: `Zone winner calculated: ${winner.team.name} for ${zone.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Zone winner calculated successfully',
      data: {
        zone: zone,
        winner: winner.team,
        standings: standings.map((s, index) => ({
          position: index + 1,
          team: s.team,
          points: s.points,
          played: s.played,
          goalDifference: s.goalDifference
        }))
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
 * @desc    Get all zone winners for a division
 * @route   GET /api/divisions/:divisionId/zone-winners
 * @access  Public
 */
exports.getZoneWinners = async (req, res) => {
  try {
    const { divisionId } = req.params;
    const { seasonId } = req.query;

    const query = {
      division: divisionId,
      isActive: true,
      zoneWinner: { $ne: null }
    };

    if (seasonId) {
      query.season = seasonId;
    }

    const zones = await Zone.find(query)
      .populate('zoneWinner', 'name shortName logo homeProvince')
      .populate('division', 'name')
      .populate('season', 'name')
      .sort({ name: 1 });

    const winners = zones.map(zone => ({
      zone: {
        id: zone._id,
        name: zone.name,
        code: zone.code,
        province: zone.province
      },
      winner: zone.zoneWinner,
      division: zone.division,
      season: zone.season
    }));

    res.status(200).json({
      success: true,
      count: winners.length,
      data: winners
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
