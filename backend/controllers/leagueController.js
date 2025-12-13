const League = require('../models/League');
const Season = require('../models/Season');
const Division = require('../models/Division');
const Team = require('../models/Team');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get all leagues
 * @route   GET /api/leagues
 * @access  Public
 */
exports.getLeagues = async (req, res) => {
  try {
    const { isActive, country, search } = req.query;
    
    const query = {};
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (country) query.country = country;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const leagues = await League.find(query)
      .populate('createdBy', 'name email')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: leagues.length,
      data: leagues
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get single league
 * @route   GET /api/leagues/:id
 * @access  Public
 */
exports.getLeague = async (req, res) => {
  try {
    const league = await League.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    // Get seasons count
    const seasonsCount = await Season.countDocuments({ league: league._id });
    
    // Get active season
    const activeSeason = await Season.findOne({ 
      league: league._id, 
      status: 'active' 
    });

    res.status(200).json({
      success: true,
      data: {
        ...league.toObject(),
        seasonsCount,
        activeSeason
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
 * @desc    Create league
 * @route   POST /api/leagues
 * @access  Private (SUPERADMIN)
 */
exports.createLeague = async (req, res) => {
  try {
    req.body.createdBy = req.user._id;
    
    // Validate tier if provided
    if (req.body.tier) {
      const tier = parseInt(req.body.tier);
      
      // Validate tier range
      if (tier < 1 || tier > 5) {
        return res.status(400).json({
          success: false,
          error: 'Tier must be between 1 and 5'
        });
      }
      
      // Check for tier uniqueness (only one Super League and one National Division One)
      if (tier === 1) {
        const existingSuperLeague = await League.findOne({ 
          tier: 1, 
          isActive: true 
        });
        
        if (existingSuperLeague) {
          return res.status(400).json({
            success: false,
            error: 'Only one Super League can be active at a time'
          });
        }
      }
      
      if (tier === 2) {
        const existingNationalDivOne = await League.findOne({ 
          tier: 2, 
          isActive: true 
        });
        
        if (existingNationalDivOne) {
          return res.status(400).json({
            success: false,
            error: 'Only one National Division One can be active at a time'
          });
        }
      }
      
      // Validate province requirement for tier 3+
      if (tier >= 3 && !req.body.province) {
        return res.status(400).json({
          success: false,
          error: 'Province is required for tier 3 and above'
        });
      }
      
      // Validate that tier 1 and 2 don't have province
      if (tier <= 2 && req.body.province) {
        return res.status(400).json({
          success: false,
          error: 'Super League and National Division One cannot be assigned to a province'
        });
      }
      
      // Validate district requirement for tier 5
      if (tier === 5 && !req.body.district) {
        return res.status(400).json({
          success: false,
          error: 'District is required for District Leagues (tier 5)'
        });
      }
      
      // Validate provincial assignment - check for duplicate provincial leagues at same tier
      if (tier >= 3 && req.body.province) {
        const existingProvincialLeague = await League.findOne({
          tier,
          province: req.body.province,
          isActive: true
        });
        
        if (existingProvincialLeague) {
          return res.status(400).json({
            success: false,
            error: `A ${req.body.tierName || 'league'} already exists for ${req.body.province} province`
          });
        }
      }
    }
    
    // Validate province if provided
    if (req.body.province) {
      const validProvinces = [
        'Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 
        'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western'
      ];
      
      if (!validProvinces.includes(req.body.province)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid province name'
        });
      }
    }
    
    const league = await League.create(req.body);

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'league_created',
      entityType: 'league',
      entityId: league._id,
      description: `League created: ${league.name}${league.tier ? ` (Tier ${league.tier})` : ''}${league.province ? ` - ${league.province}` : ''}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(201).json({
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
 * @desc    Update league
 * @route   PUT /api/leagues/:id
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.updateLeague = async (req, res) => {
  try {
    let league = await League.findById(req.params.id);

    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    // Validate tier changes if tier is being updated
    if (req.body.tier && req.body.tier !== league.tier) {
      const newTier = parseInt(req.body.tier);
      
      // Validate tier range
      if (newTier < 1 || newTier > 5) {
        return res.status(400).json({
          success: false,
          error: 'Tier must be between 1 and 5'
        });
      }
      
      // Check for tier uniqueness for tier 1 and 2
      if (newTier === 1) {
        const existingSuperLeague = await League.findOne({ 
          tier: 1, 
          isActive: true,
          _id: { $ne: req.params.id }
        });
        
        if (existingSuperLeague) {
          return res.status(400).json({
            success: false,
            error: 'Only one Super League can be active at a time'
          });
        }
      }
      
      if (newTier === 2) {
        const existingNationalDivOne = await League.findOne({ 
          tier: 2, 
          isActive: true,
          _id: { $ne: req.params.id }
        });
        
        if (existingNationalDivOne) {
          return res.status(400).json({
            success: false,
            error: 'Only one National Division One can be active at a time'
          });
        }
      }
      
      // Validate province requirement for tier 3+
      const province = req.body.province || league.province;
      if (newTier >= 3 && !province) {
        return res.status(400).json({
          success: false,
          error: 'Province is required for tier 3 and above'
        });
      }
      
      // Validate that tier 1 and 2 don't have province
      if (newTier <= 2 && province) {
        return res.status(400).json({
          success: false,
          error: 'Super League and National Division One cannot be assigned to a province'
        });
      }
    }
    
    // Validate province changes
    if (req.body.province && req.body.province !== league.province) {
      const validProvinces = [
        'Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 
        'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western'
      ];
      
      if (!validProvinces.includes(req.body.province)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid province name'
        });
      }
      
      // Check for duplicate provincial leagues at same tier
      const tier = req.body.tier || league.tier;
      if (tier >= 3) {
        const existingProvincialLeague = await League.findOne({
          tier,
          province: req.body.province,
          isActive: true,
          _id: { $ne: req.params.id }
        });
        
        if (existingProvincialLeague) {
          return res.status(400).json({
            success: false,
            error: `A league at tier ${tier} already exists for ${req.body.province} province`
          });
        }
      }
    }

    const oldData = league.toObject();
    league = await League.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'league_updated',
      entityType: 'league',
      entityId: league._id,
      description: `League updated: ${league.name}`,
      changes: {
        before: oldData,
        after: league.toObject()
      },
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
 * @desc    Delete league
 * @route   DELETE /api/leagues/:id
 * @access  Private (SUPERADMIN)
 */
exports.deleteLeague = async (req, res) => {
  try {
    const league = await League.findById(req.params.id);

    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    // Check if league has seasons
    const seasonsCount = await Season.countDocuments({ league: league._id });
    if (seasonsCount > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete league with existing seasons. Delete seasons first.'
      });
    }

    await league.deleteOne();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'league_deleted',
      entityType: 'league',
      entityId: league._id,
      description: `League deleted: ${league.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'League deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get league statistics
 * @route   GET /api/leagues/:id/stats
 * @access  Public
 */
exports.getLeagueStats = async (req, res) => {
  try {
    const league = await League.findById(req.params.id);

    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    const stats = {
      totalSeasons: await Season.countDocuments({ league: league._id }),
      activeSeasons: await Season.countDocuments({ league: league._id, status: 'active' }),
      totalDivisions: await Division.countDocuments({ league: league._id }),
      totalTeams: await Team.countDocuments({ league: league._id }),
      activeTeams: await Team.countDocuments({ league: league._id, isActive: true })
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
 * @desc    Update league settings
 * @route   PUT /api/leagues/:id/settings
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.updateLeagueSettings = async (req, res) => {
  try {
    const league = await League.findById(req.params.id);

    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    const oldSettings = league.settings;
    league.settings = { ...league.settings, ...req.body };
    await league.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'settings_changed',
      entityType: 'league',
      entityId: league._id,
      description: `League settings updated: ${league.name}`,
      changes: {
        before: { settings: oldSettings },
        after: { settings: league.settings }
      },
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
 * @desc    Export league data
 * @route   GET /api/leagues/:id/export
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.exportLeagueData = async (req, res) => {
  try {
    const league = await League.findById(req.params.id);

    if (!league) {
      return res.status(404).json({
        success: false,
        error: 'League not found'
      });
    }

    // Get all related data
    const seasons = await Season.find({ league: league._id });
    const divisions = await Division.find({ league: league._id });
    const teams = await Team.find({ league: league._id });

    const exportData = {
      league: league.toObject(),
      seasons: seasons.map(s => s.toObject()),
      divisions: divisions.map(d => d.toObject()),
      teams: teams.map(t => t.toObject()),
      exportDate: new Date(),
      version: '1.0'
    };

    // Log the export
    await AuditLog.logAction({
      user: req.user._id,
      action: 'data_export',
      entityType: 'league',
      entityId: league._id,
      description: `League data exported: ${league.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: exportData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
