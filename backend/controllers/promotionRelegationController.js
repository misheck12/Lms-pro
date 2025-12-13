const PromotionRelegation = require('../models/PromotionRelegation');
const League = require('../models/League');
const Team = require('../models/Team');
const Season = require('../models/Season');
const Standing = require('../models/Standing');
const Division = require('../models/Division');
const Zone = require('../models/Zone');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Calculate promotion and relegation for all tiers in a season
 * @route   POST /api/promotion-relegation/calculate
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.calculatePromotionRelegation = async (req, res) => {
  try {
    const { seasonId } = req.body;

    if (!seasonId) {
      return res.status(400).json({
        success: false,
        error: 'Season ID is required'
      });
    }

    const season = await Season.findById(seasonId).populate('league');
    if (!season) {
      return res.status(404).json({
        success: false,
        error: 'Season not found'
      });
    }

    // Check if season is completed
    if (season.status !== 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Season must be completed before calculating promotion/relegation'
      });
    }

    const movements = [];

    // Get all divisions for this season
    const divisions = await Division.find({ season: seasonId })
      .populate('league')
      .populate('season');

    // Process each tier
    for (const division of divisions) {
      const league = division.league;
      
      if (!league.tier) {
        continue; // Skip leagues without tier information
      }

      // Get standings for this division
      const standings = await Standing.find({ 
        division: division._id,
        season: seasonId 
      })
        .populate('team')
        .sort({ points: -1, goalDifference: -1, goalsFor: -1 });

      if (standings.length === 0) {
        continue;
      }

      // Calculate movements based on tier
      const tierMovements = await calculateTierMovements(
        league,
        division,
        standings,
        seasonId
      );

      movements.push(...tierMovements);
    }

    res.status(200).json({
      success: true,
      message: 'Promotion and relegation calculated successfully',
      count: movements.length,
      data: movements
    });
  } catch (error) {
    console.error('Error calculating promotion/relegation:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Calculate movements for a specific tier
 */
async function calculateTierMovements(league, division, standings, seasonId) {
  const movements = [];

  switch (league.tier) {
    case 1: // Super League
      movements.push(...await calculateSuperLeagueMovements(league, division, standings, seasonId));
      break;
    case 2: // National Division One
      movements.push(...await calculateNationalDivisionOneMovements(league, division, standings, seasonId));
      break;
    case 3: // Provincial Division One
      movements.push(...await calculateProvincialDivisionOneMovements(league, division, standings, seasonId));
      break;
    case 4: // Provincial Division Two
      movements.push(...await calculateProvincialDivisionTwoMovements(league, division, standings, seasonId));
      break;
    default:
      // District leagues (Tier 5) - no automatic promotion/relegation
      break;
  }

  return movements;
}

/**
 * Calculate Super League movements (Tier 1)
 * - Bottom 4 relegated to National Division One
 */
async function calculateSuperLeagueMovements(league, division, standings, seasonId) {
  const movements = [];
  const relegationSlots = league.relegationSlots || 4;

  // Get National Division One league
  const nationalDivOne = await League.findOne({ tier: 2, isActive: true });
  if (!nationalDivOne) {
    throw new Error('National Division One league not found');
  }

  // Bottom teams relegated
  const relegatedTeams = standings.slice(-relegationSlots);

  for (let i = 0; i < relegatedTeams.length; i++) {
    const standing = relegatedTeams[i];
    const position = standings.length - i;

    movements.push({
      season: seasonId,
      team: standing.team._id,
      teamName: standing.team.name,
      movementType: 'relegation',
      fromLeague: league._id,
      fromLeagueName: league.name,
      toLeague: nationalDivOne._id,
      toLeagueName: nationalDivOne.name,
      fromTier: 1,
      toTier: 2,
      finalPosition: position,
      isAutomatic: true,
      reason: `Finished in position ${position} (relegation zone)`
    });
  }

  return movements;
}

/**
 * Calculate National Division One movements (Tier 2)
 * - Top 4 promoted to Super League
 * - Bottom 4 relegated to Provincial Division One (return to home province)
 */
async function calculateNationalDivisionOneMovements(league, division, standings, seasonId) {
  const movements = [];
  const promotionSlots = league.promotionSlots || 4;
  const relegationSlots = league.relegationSlots || 4;

  // Get Super League
  const superLeague = await League.findOne({ tier: 1, isActive: true });
  if (!superLeague) {
    throw new Error('Super League not found');
  }

  // Top teams promoted to Super League
  const promotedTeams = standings.slice(0, promotionSlots);

  for (let i = 0; i < promotedTeams.length; i++) {
    const standing = promotedTeams[i];
    const position = i + 1;

    movements.push({
      season: seasonId,
      team: standing.team._id,
      teamName: standing.team.name,
      movementType: 'promotion',
      fromLeague: league._id,
      fromLeagueName: league.name,
      toLeague: superLeague._id,
      toLeagueName: superLeague.name,
      fromTier: 2,
      toTier: 1,
      finalPosition: position,
      isAutomatic: true,
      reason: `Finished in position ${position} (promotion zone)`
    });
  }

  // Bottom teams relegated to Provincial Division One
  const relegatedTeams = standings.slice(-relegationSlots);

  for (let i = 0; i < relegatedTeams.length; i++) {
    const standing = relegatedTeams[i];
    const position = standings.length - i;
    const team = standing.team;

    // Find the team's home province league
    const provincialLeague = await League.findOne({
      tier: 3,
      province: team.homeProvince,
      isActive: true
    });

    if (!provincialLeague) {
      console.warn(`Provincial Division One league not found for province: ${team.homeProvince}`);
      continue;
    }

    movements.push({
      season: seasonId,
      team: team._id,
      teamName: team.name,
      movementType: 'relegation',
      fromLeague: league._id,
      fromLeagueName: league.name,
      toLeague: provincialLeague._id,
      toLeagueName: provincialLeague.name,
      fromTier: 2,
      toTier: 3,
      finalPosition: position,
      isAutomatic: true,
      reason: `Finished in position ${position} (relegation zone) - returning to ${team.homeProvince}`
    });
  }

  return movements;
}

/**
 * Calculate Provincial Division One movements (Tier 3)
 * - Champion qualifies for National Playoff (not automatic promotion)
 * - Bottom 2-4 teams relegated to Provincial Division Two
 * - Zone winners from Division Two promoted to fill vacated spots
 */
async function calculateProvincialDivisionOneMovements(league, division, standings, seasonId) {
  const movements = [];
  const relegationSlots = league.relegationSlots || 3;

  // Champion qualifies for National Playoff (handled separately)
  // This is just informational, not a movement
  const champion = standings[0];
  if (champion) {
    movements.push({
      season: seasonId,
      team: champion.team._id,
      teamName: champion.team.name,
      movementType: 'playoff_qualification',
      fromLeague: league._id,
      fromLeagueName: league.name,
      toLeague: null,
      toLeagueName: 'National Playoff',
      fromTier: 3,
      toTier: 2,
      finalPosition: 1,
      isAutomatic: true,
      reason: 'Provincial champion - qualified for National Playoff'
    });
  }

  // Find Provincial Division Two league for this province
  const provincialDivTwo = await League.findOne({
    tier: 4,
    province: league.province,
    isActive: true
  });

  if (!provincialDivTwo) {
    console.warn(`Provincial Division Two league not found for province: ${league.province}`);
    return movements;
  }

  // Get the Division Two division to check for zones
  const divTwoDivision = await Division.findOne({
    league: provincialDivTwo._id,
    season: seasonId
  });

  // Bottom teams relegated to Provincial Division Two
  const relegatedTeams = standings.slice(-relegationSlots);

  for (let i = 0; i < relegatedTeams.length; i++) {
    const standing = relegatedTeams[i];
    const position = standings.length - i;
    const team = standing.team;

    // Determine which zone the team should be relegated to (if zones exist)
    let targetZone = null;
    if (divTwoDivision && divTwoDivision.hasZones) {
      // Find zones for this division
      const zones = await Zone.find({
        division: divTwoDivision._id,
        season: seasonId,
        isActive: true
      });

      // Assign to zone based on geographic proximity or capacity
      // For now, assign to zone with most capacity
      if (zones.length > 0) {
        targetZone = zones.reduce((minZone, zone) => {
          const minCapacity = minZone.teams.length;
          const zoneCapacity = zone.teams.length;
          return zoneCapacity < minCapacity ? zone : minZone;
        });
      }
    }

    movements.push({
      season: seasonId,
      team: team._id,
      teamName: team.name,
      movementType: 'relegation',
      fromLeague: league._id,
      fromLeagueName: league.name,
      toLeague: provincialDivTwo._id,
      toLeagueName: provincialDivTwo.name,
      fromTier: 3,
      toTier: 4,
      finalPosition: position,
      isAutomatic: true,
      reason: `Finished in position ${position} (relegation zone)`,
      targetZone: targetZone ? {
        zoneId: targetZone._id,
        zoneName: targetZone.name,
        zoneCode: targetZone.code
      } : null
    });
  }

  // Get promotion movements from Provincial Division Two
  // This ensures we have the corresponding promotions
  if (divTwoDivision) {
    const divTwoStandings = await Standing.find({ 
      division: divTwoDivision._id,
      season: seasonId 
    })
      .populate('team')
      .sort({ points: -1, goalDifference: -1, goalsFor: -1 });

    const divTwoPromotions = await calculateProvincialDivisionTwoPromotions(
      provincialDivTwo,
      divTwoDivision,
      divTwoStandings,
      seasonId,
      league,
      relegationSlots
    );

    movements.push(...divTwoPromotions);
  }

  return movements;
}

/**
 * Calculate Provincial Division Two promotions (Tier 4 to Tier 3)
 * - Zone winners promoted to Provincial Division One
 * - If multiple zones, may require inter-zone playoff
 * This is called from Provincial Division One to ensure coordination
 */
async function calculateProvincialDivisionTwoPromotions(
  league,
  division,
  standings,
  seasonId,
  targetLeague,
  availableSlots
) {
  const movements = [];

  // Check if this division has zones
  if (!division.hasZones) {
    // No zones - simple promotion of top teams
    const promotionSlots = Math.min(availableSlots, league.promotionSlots || 2);
    const promotedTeams = standings.slice(0, promotionSlots);

    for (let i = 0; i < promotedTeams.length; i++) {
      const standing = promotedTeams[i];
      const position = i + 1;

      movements.push({
        season: seasonId,
        team: standing.team._id,
        teamName: standing.team.name,
        movementType: 'promotion',
        fromLeague: league._id,
        fromLeagueName: league.name,
        toLeague: targetLeague._id,
        toLeagueName: targetLeague.name,
        fromTier: 4,
        toTier: 3,
        finalPosition: position,
        isAutomatic: true,
        reason: `Finished in position ${position} (promotion zone)`
      });
    }
  } else {
    // Has zones - promote zone winners
    const zones = await Zone.find({
      division: division._id,
      season: seasonId,
      isActive: true
    }).populate('zoneWinner');

    const zoneWinners = [];
    
    for (const zone of zones) {
      if (zone.zoneWinner) {
        const team = await Team.findById(zone.zoneWinner);
        zoneWinners.push({
          team: team,
          zone: zone,
          zoneName: zone.name,
          zoneCode: zone.code
        });
      }
    }

    // If multiple zones and limited slots, need inter-zone playoff
    if (zoneWinners.length > availableSlots) {
      // Mark teams for inter-zone playoff
      for (const winner of zoneWinners) {
        movements.push({
          season: seasonId,
          team: winner.team._id,
          teamName: winner.team.name,
          movementType: 'playoff_qualification',
          fromLeague: league._id,
          fromLeagueName: league.name,
          toLeague: targetLeague._id,
          toLeagueName: targetLeague.name,
          fromTier: 4,
          toTier: 3,
          finalPosition: 1,
          isAutomatic: false,
          reason: `${winner.zoneName} winner - qualified for inter-zone playoff (${zoneWinners.length} zones competing for ${availableSlots} promotion slots)`,
          zoneInfo: {
            zoneName: winner.zoneName,
            zoneCode: winner.zoneCode,
            requiresPlayoff: true,
            totalZones: zoneWinners.length,
            availableSlots: availableSlots
          }
        });
      }
    } else {
      // Enough slots for all zone winners - automatic promotion
      for (const winner of zoneWinners) {
        movements.push({
          season: seasonId,
          team: winner.team._id,
          teamName: winner.team.name,
          movementType: 'promotion',
          fromLeague: league._id,
          fromLeagueName: league.name,
          toLeague: targetLeague._id,
          toLeagueName: targetLeague.name,
          fromTier: 4,
          toTier: 3,
          finalPosition: 1,
          isAutomatic: true,
          reason: `${winner.zoneName} winner`,
          zoneInfo: {
            zoneName: winner.zoneName,
            zoneCode: winner.zoneCode,
            requiresPlayoff: false
          }
        });
      }
    }
  }

  return movements;
}

/**
 * Calculate Provincial Division Two movements (Tier 4)
 * - Zone winners promoted to Provincial Division One
 * - If multiple zones, may require inter-zone playoff
 * Note: This is called independently, but promotion logic is coordinated
 * with Provincial Division One relegation
 */
async function calculateProvincialDivisionTwoMovements(league, division, standings, seasonId) {
  const movements = [];

  // Find Provincial Division One league for this province
  const provincialDivOne = await League.findOne({
    tier: 3,
    province: league.province,
    isActive: true
  });

  if (!provincialDivOne) {
    console.warn(`Provincial Division One league not found for province: ${league.province}`);
    return movements;
  }

  // Get the number of available slots from Provincial Division One
  // This is typically the relegation slots from Div One
  const availableSlots = provincialDivOne.relegationSlots || 3;

  // Use the coordinated promotion calculation
  const promotionMovements = await calculateProvincialDivisionTwoPromotions(
    league,
    division,
    standings,
    seasonId,
    provincialDivOne,
    availableSlots
  );

  movements.push(...promotionMovements);

  return movements;
}

/**
 * @desc    Confirm and execute promotion/relegation movements
 * @route   POST /api/promotion-relegation/confirm
 * @access  Private (SUPER_ADMIN)
 */
exports.confirmMovements = async (req, res) => {
  try {
    const { seasonId, movements } = req.body;

    if (!seasonId || !movements || !Array.isArray(movements)) {
      return res.status(400).json({
        success: false,
        error: 'Season ID and movements array are required'
      });
    }

    const confirmedMovements = [];
    const errors = [];

    // Process each movement
    for (const movement of movements) {
      try {
        // Skip playoff qualifications (not actual movements)
        if (movement.movementType === 'playoff_qualification') {
          continue;
        }

        // Create promotion/relegation record
        const record = await PromotionRelegation.create({
          season: seasonId,
          team: movement.team,
          movementType: movement.movementType,
          fromLeague: movement.fromLeague,
          toLeague: movement.toLeague,
          fromTier: movement.fromTier,
          toTier: movement.toTier,
          finalPosition: movement.finalPosition,
          isAutomatic: movement.isAutomatic !== false,
          playoffResult: movement.playoffResult || null,
          confirmedBy: req.user._id,
          notes: movement.reason
        });

        // Update team's current tier and tier history
        const team = await Team.findById(movement.team);
        if (team) {
          team.currentTier = movement.toTier;
          
          // Update highest tier reached
          if (movement.toTier < team.highestTierReached) {
            team.highestTierReached = movement.toTier;
          }

          // Add to tier history
          team.tierHistory.push({
            season: seasonId,
            tier: movement.fromTier,
            league: movement.fromLeague,
            finalPosition: movement.finalPosition,
            movement: movement.movementType === 'promotion' ? 'promoted' : 'relegated'
          });

          await team.save();
        }

        confirmedMovements.push(record);

        // Log the action
        await AuditLog.logAction({
          user: req.user._id,
          action: `team_${movement.movementType}`,
          entityType: 'team',
          entityId: movement.team,
          description: `Team ${movement.movementType}: ${movement.teamName} from ${movement.fromLeagueName} to ${movement.toLeagueName}`,
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
          status: 'success'
        });
      } catch (error) {
        errors.push({
          team: movement.teamName,
          error: error.message
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Movements confirmed successfully',
      confirmed: confirmedMovements.length,
      errors: errors.length > 0 ? errors : undefined,
      data: confirmedMovements
    });
  } catch (error) {
    console.error('Error confirming movements:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get movement history for a season
 * @route   GET /api/promotion-relegation/season/:seasonId
 * @access  Public
 */
exports.getMovementHistory = async (req, res) => {
  try {
    const { seasonId } = req.params;

    const movements = await PromotionRelegation.find({ season: seasonId })
      .populate('team', 'name shortName logo homeProvince')
      .populate('fromLeague', 'name tier tierName')
      .populate('toLeague', 'name tier tierName')
      .populate('season', 'name')
      .populate('confirmedBy', 'firstName lastName email')
      .sort({ fromTier: 1, finalPosition: 1 });

    res.status(200).json({
      success: true,
      count: movements.length,
      data: movements
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get movement history for a specific team
 * @route   GET /api/promotion-relegation/team/:teamId
 * @access  Public
 */
exports.getTeamMovementHistory = async (req, res) => {
  try {
    const { teamId } = req.params;

    const movements = await PromotionRelegation.find({ team: teamId })
      .populate('fromLeague', 'name tier tierName')
      .populate('toLeague', 'name tier tierName')
      .populate('season', 'name startDate endDate')
      .sort({ confirmedAt: -1 });

    res.status(200).json({
      success: true,
      count: movements.length,
      data: movements
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = exports;
