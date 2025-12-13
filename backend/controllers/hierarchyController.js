const League = require('../models/League');
const Season = require('../models/Season');
const Division = require('../models/Division');
const Zone = require('../models/Zone');
const Team = require('../models/Team');

/**
 * @desc    Get complete hierarchy tree structure
 * @route   GET /api/hierarchy
 * @access  Public
 */
exports.getCompleteHierarchy = async (req, res) => {
  try {
    const { seasonId } = req.query;

    // Build the hierarchy tree
    const hierarchy = {
      tier1: null, // Super League
      tier2: null, // National Division One
      tier3: [], // Provincial Division One (10 provinces)
      tier4: [], // Provincial Division Two (by province, with zones)
      tier5: [] // District Leagues (by province and district)
    };

    // Get Super League (Tier 1)
    const superLeague = await League.findOne({ tier: 1, isActive: true })
      .populate('createdBy', 'name email')
      .lean();
    
    if (superLeague) {
      const teamCount = await Team.countDocuments({ 
        league: superLeague._id, 
        isActive: true 
      });
      hierarchy.tier1 = {
        ...superLeague,
        teamCount
      };
    }

    // Get National Division One (Tier 2)
    const nationalDivOne = await League.findOne({ tier: 2, isActive: true })
      .populate('createdBy', 'name email')
      .lean();
    
    if (nationalDivOne) {
      const teamCount = await Team.countDocuments({ 
        league: nationalDivOne._id, 
        isActive: true 
      });
      hierarchy.tier2 = {
        ...nationalDivOne,
        teamCount
      };
    }

    // Get Provincial Division One leagues (Tier 3) - grouped by province
    const provincialDivOne = await League.find({ tier: 3, isActive: true })
      .populate('createdBy', 'name email')
      .lean();
    
    for (const league of provincialDivOne) {
      const teamCount = await Team.countDocuments({ 
        league: league._id, 
        isActive: true 
      });
      hierarchy.tier3.push({
        ...league,
        teamCount
      });
    }

    // Get Provincial Division Two leagues (Tier 4) - with zones
    const provincialDivTwo = await League.find({ tier: 4, isActive: true })
      .populate('createdBy', 'name email')
      .lean();
    
    for (const league of provincialDivTwo) {
      const teamCount = await Team.countDocuments({ 
        league: league._id, 
        isActive: true 
      });
      
      // Get zones for this league if it has zones
      let zones = [];
      if (league.hasZones) {
        zones = await Zone.find({ league: league._id, isActive: true })
          .populate('zoneWinner', 'name')
          .lean();
        
        // Add team count for each zone
        for (const zone of zones) {
          zone.teamCount = zone.teams ? zone.teams.length : 0;
        }
      }
      
      hierarchy.tier4.push({
        ...league,
        teamCount,
        zones
      });
    }

    // Get District Leagues (Tier 5)
    const districtLeagues = await League.find({ tier: 5, isActive: true })
      .populate('createdBy', 'name email')
      .lean();
    
    for (const league of districtLeagues) {
      const teamCount = await Team.countDocuments({ 
        league: league._id, 
        isActive: true 
      });
      hierarchy.tier5.push({
        ...league,
        teamCount
      });
    }

    // Calculate summary statistics
    const summary = {
      totalLeagues: (hierarchy.tier1 ? 1 : 0) + 
                    (hierarchy.tier2 ? 1 : 0) + 
                    hierarchy.tier3.length + 
                    hierarchy.tier4.length + 
                    hierarchy.tier5.length,
      totalTeams: (hierarchy.tier1?.teamCount || 0) + 
                  (hierarchy.tier2?.teamCount || 0) + 
                  hierarchy.tier3.reduce((sum, l) => sum + l.teamCount, 0) +
                  hierarchy.tier4.reduce((sum, l) => sum + l.teamCount, 0) +
                  hierarchy.tier5.reduce((sum, l) => sum + l.teamCount, 0),
      provincesWithLeagues: new Set([
        ...hierarchy.tier3.map(l => l.province),
        ...hierarchy.tier4.map(l => l.province),
        ...hierarchy.tier5.map(l => l.province)
      ].filter(Boolean)).size,
      totalZones: hierarchy.tier4.reduce((sum, l) => sum + (l.zones?.length || 0), 0)
    };

    res.status(200).json({
      success: true,
      data: {
        hierarchy,
        summary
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
 * @desc    Get all leagues by tier
 * @route   GET /api/hierarchy/tier/:tier
 * @access  Public
 */
exports.getLeaguesByTier = async (req, res) => {
  try {
    const { tier } = req.params;
    const tierNum = parseInt(tier);

    if (tierNum < 1 || tierNum > 5) {
      return res.status(400).json({
        success: false,
        error: 'Tier must be between 1 and 5'
      });
    }

    const leagues = await League.find({ tier: tierNum, isActive: true })
      .populate('createdBy', 'name email')
      .sort({ province: 1, name: 1 })
      .lean();

    // Add team counts and additional info
    const enrichedLeagues = await Promise.all(
      leagues.map(async (league) => {
        const teamCount = await Team.countDocuments({ 
          league: league._id, 
          isActive: true 
        });

        const divisionCount = await Division.countDocuments({ 
          league: league._id, 
          isActive: true 
        });

        let zones = [];
        if (league.hasZones) {
          zones = await Zone.find({ league: league._id, isActive: true })
            .select('name code teams zoneWinner')
            .populate('zoneWinner', 'name')
            .lean();
          
          zones = zones.map(zone => ({
            ...zone,
            teamCount: zone.teams ? zone.teams.length : 0
          }));
        }

        return {
          ...league,
          teamCount,
          divisionCount,
          zones
        };
      })
    );

    res.status(200).json({
      success: true,
      count: enrichedLeagues.length,
      tier: tierNum,
      tierName: enrichedLeagues[0]?.tierName || null,
      data: enrichedLeagues
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get all leagues by province
 * @route   GET /api/hierarchy/province/:province
 * @access  Public
 */
exports.getLeaguesByProvince = async (req, res) => {
  try {
    const { province } = req.params;

    // Validate province
    const validProvinces = [
      'Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 
      'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western'
    ];

    if (!validProvinces.includes(province)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid province name'
      });
    }

    const leagues = await League.find({ province, isActive: true })
      .populate('createdBy', 'name email')
      .sort({ tier: 1, name: 1 })
      .lean();

    // Add team counts and additional info
    const enrichedLeagues = await Promise.all(
      leagues.map(async (league) => {
        const teamCount = await Team.countDocuments({ 
          league: league._id, 
          isActive: true 
        });

        const divisionCount = await Division.countDocuments({ 
          league: league._id, 
          isActive: true 
        });

        let zones = [];
        if (league.hasZones) {
          zones = await Zone.find({ league: league._id, isActive: true })
            .select('name code teams zoneWinner')
            .populate('zoneWinner', 'name')
            .lean();
          
          zones = zones.map(zone => ({
            ...zone,
            teamCount: zone.teams ? zone.teams.length : 0
          }));
        }

        return {
          ...league,
          teamCount,
          divisionCount,
          zones
        };
      })
    );

    res.status(200).json({
      success: true,
      count: enrichedLeagues.length,
      province,
      data: enrichedLeagues
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get provincial structure (all tiers for a province)
 * @route   GET /api/hierarchy/provincial-structure/:province
 * @access  Public
 */
exports.getProvincialStructure = async (req, res) => {
  try {
    const { province } = req.params;

    // Validate province
    const validProvinces = [
      'Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 
      'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western'
    ];

    if (!validProvinces.includes(province)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid province name'
      });
    }

    // Get all leagues for this province, organized by tier
    const structure = {
      province,
      tier3: null, // Provincial Division One
      tier4: null, // Provincial Division Two (with zones)
      tier5: []    // District Leagues
    };

    // Get Provincial Division One (Tier 3)
    const divOne = await League.findOne({ tier: 3, province, isActive: true })
      .populate('createdBy', 'name email')
      .lean();
    
    if (divOne) {
      const teamCount = await Team.countDocuments({ 
        league: divOne._id, 
        isActive: true 
      });
      const teams = await Team.find({ league: divOne._id, isActive: true })
        .select('name shortName logo currentTier')
        .lean();
      
      structure.tier3 = {
        ...divOne,
        teamCount,
        teams
      };
    }

    // Get Provincial Division Two (Tier 4)
    const divTwo = await League.findOne({ tier: 4, province, isActive: true })
      .populate('createdBy', 'name email')
      .lean();
    
    if (divTwo) {
      const teamCount = await Team.countDocuments({ 
        league: divTwo._id, 
        isActive: true 
      });
      
      let zones = [];
      if (divTwo.hasZones) {
        zones = await Zone.find({ league: divTwo._id, isActive: true })
          .populate('teams', 'name shortName logo')
          .populate('zoneWinner', 'name')
          .lean();
        
        zones = zones.map(zone => ({
          ...zone,
          teamCount: zone.teams ? zone.teams.length : 0
        }));
      }
      
      structure.tier4 = {
        ...divTwo,
        teamCount,
        zones
      };
    }

    // Get District Leagues (Tier 5)
    const districtLeagues = await League.find({ tier: 5, province, isActive: true })
      .populate('createdBy', 'name email')
      .lean();
    
    for (const league of districtLeagues) {
      const teamCount = await Team.countDocuments({ 
        league: league._id, 
        isActive: true 
      });
      const teams = await Team.find({ league: league._id, isActive: true })
        .select('name shortName logo currentTier')
        .lean();
      
      structure.tier5.push({
        ...league,
        teamCount,
        teams
      });
    }

    // Calculate summary
    const summary = {
      totalLeagues: (structure.tier3 ? 1 : 0) + 
                    (structure.tier4 ? 1 : 0) + 
                    structure.tier5.length,
      totalTeams: (structure.tier3?.teamCount || 0) + 
                  (structure.tier4?.teamCount || 0) + 
                  structure.tier5.reduce((sum, l) => sum + l.teamCount, 0),
      totalZones: structure.tier4?.zones?.length || 0,
      totalDistricts: structure.tier5.length
    };

    res.status(200).json({
      success: true,
      data: {
        structure,
        summary
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
