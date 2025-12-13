const User = require('../models/User');
const League = require('../models/League');
const Team = require('../models/Team');
const Fixture = require('../models/Fixture');
const AuditLog = require('../models/AuditLog');
const { ROLES } = require('../constants/roles');
const os = require('os');
const mongoose = require('mongoose');

/**
 * @desc    Get system-wide metrics
 * @route   GET /api/superadmin/metrics
 * @access  Private (SUPERADMIN)
 */
exports.getSystemMetrics = async (req, res) => {
  try {
    const { timeRange = '7d' } = req.query;

    // Calculate date range
    const now = new Date();
    const daysAgo = parseInt(timeRange) || 7;
    const startDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

    // User metrics
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const newUsers = await User.countDocuments({ createdAt: { $gte: startDate } });
    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    // League metrics
    const totalLeagues = await League.countDocuments();
    const activeLeagues = await League.countDocuments({ isActive: true });
    const newLeagues = await League.countDocuments({ createdAt: { $gte: startDate } });

    // Team metrics
    const totalTeams = await Team.countDocuments();
    const newTeams = await Team.countDocuments({ createdAt: { $gte: startDate } });

    // Fixture metrics
    const totalFixtures = await Fixture.countDocuments();
    const completedFixtures = await Fixture.countDocuments({ status: 'completed' });
    const upcomingFixtures = await Fixture.countDocuments({ 
      status: 'scheduled',
      scheduledDate: { $gte: now }
    });

    // Activity metrics
    const recentActivity = await AuditLog.countDocuments({ 
      timestamp: { $gte: startDate } 
    });
    const failedActions = await AuditLog.countDocuments({ 
      timestamp: { $gte: startDate },
      status: 'failure'
    });

    // Database metrics
    const dbStats = await mongoose.connection.db.stats();

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          new: newUsers,
          byRole: usersByRole,
          growth: totalUsers > 0 ? ((newUsers / totalUsers) * 100).toFixed(2) : 0
        },
        leagues: {
          total: totalLeagues,
          active: activeLeagues,
          new: newLeagues,
          growth: totalLeagues > 0 ? ((newLeagues / totalLeagues) * 100).toFixed(2) : 0
        },
        teams: {
          total: totalTeams,
          new: newTeams,
          growth: totalTeams > 0 ? ((newTeams / totalTeams) * 100).toFixed(2) : 0
        },
        fixtures: {
          total: totalFixtures,
          completed: completedFixtures,
          upcoming: upcomingFixtures,
          completionRate: totalFixtures > 0 ? ((completedFixtures / totalFixtures) * 100).toFixed(2) : 0
        },
        activity: {
          total: recentActivity,
          failed: failedActions,
          successRate: recentActivity > 0 ? (((recentActivity - failedActions) / recentActivity) * 100).toFixed(2) : 100
        },
        database: {
          size: (dbStats.dataSize / (1024 * 1024)).toFixed(2) + ' MB',
          collections: dbStats.collections,
          indexes: dbStats.indexes,
          avgObjSize: (dbStats.avgObjSize / 1024).toFixed(2) + ' KB'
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
 * @desc    Get system health status
 * @route   GET /api/superadmin/health
 * @access  Private (SUPERADMIN)
 */
exports.getSystemHealth = async (req, res) => {
  try {
    // System info
    const systemInfo = {
      platform: os.platform(),
      arch: os.arch(),
      cpus: os.cpus().length,
      totalMemory: (os.totalmem() / (1024 * 1024 * 1024)).toFixed(2) + ' GB',
      freeMemory: (os.freemem() / (1024 * 1024 * 1024)).toFixed(2) + ' GB',
      uptime: Math.floor(os.uptime() / 3600) + ' hours',
      nodeVersion: process.version
    };

    // Database health
    const dbState = mongoose.connection.readyState;
    const dbHealth = {
      connected: dbState === 1,
      state: ['disconnected', 'connected', 'connecting', 'disconnecting'][dbState],
      host: mongoose.connection.host,
      name: mongoose.connection.name
    };

    // Memory usage
    const memUsage = process.memoryUsage();
    const memoryHealth = {
      heapUsed: (memUsage.heapUsed / (1024 * 1024)).toFixed(2) + ' MB',
      heapTotal: (memUsage.heapTotal / (1024 * 1024)).toFixed(2) + ' MB',
      external: (memUsage.external / (1024 * 1024)).toFixed(2) + ' MB',
      rss: (memUsage.rss / (1024 * 1024)).toFixed(2) + ' MB'
    };

    // CPU usage
    const cpuUsage = process.cpuUsage();
    const cpuHealth = {
      user: (cpuUsage.user / 1000000).toFixed(2) + ' seconds',
      system: (cpuUsage.system / 1000000).toFixed(2) + ' seconds'
    };

    // Overall health status
    const isHealthy = dbHealth.connected && 
                     (os.freemem() / os.totalmem()) > 0.1 &&
                     (memUsage.heapUsed / memUsage.heapTotal) < 0.9;

    res.status(200).json({
      success: true,
      data: {
        status: isHealthy ? 'healthy' : 'warning',
        timestamp: new Date(),
        system: systemInfo,
        database: dbHealth,
        memory: memoryHealth,
        cpu: cpuHealth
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
 * @desc    Get all users with filters
 * @route   GET /api/superadmin/users
 * @access  Private (SUPERADMIN)
 */
exports.getAllUsers = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      role, 
      isActive, 
      search,
      league,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};
    
    if (role !== undefined) query.role = parseInt(role);
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (league) query['leagues.league'] = league;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const users = await User.find(query)
      .select('-password')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: users,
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
 * @desc    Update user role
 * @route   PUT /api/superadmin/users/:id/role
 * @access  Private (SUPERADMIN)
 */
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (role === undefined || !Object.values(ROLES).includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role value'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Prevent changing own role
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: 'Cannot change your own role'
      });
    }

    const oldRole = user.role;
    user.role = role;
    await user.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'role_updated',
      entityType: 'user',
      entityId: user._id,
      description: `User role changed from ${oldRole} to ${role}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Toggle user active status
 * @route   PUT /api/superadmin/users/:id/toggle-active
 * @access  Private (SUPERADMIN)
 */
exports.toggleUserActive = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Prevent deactivating own account
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: 'Cannot deactivate your own account'
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: user.isActive ? 'user_activated' : 'user_deactivated',
      entityType: 'user',
      entityId: user._id,
      description: `User ${user.isActive ? 'activated' : 'deactivated'}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/superadmin/users/:id
 * @access  Private (SUPERADMIN)
 */
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Prevent deleting own account
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete your own account'
      });
    }

    await user.deleteOne();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'user_deleted',
      entityType: 'user',
      entityId: user._id,
      description: `User deleted: ${user.email}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get audit logs
 * @route   GET /api/superadmin/audit-logs
 * @access  Private (SUPERADMIN)
 */
exports.getAuditLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      action,
      entityType,
      status,
      userId,
      startDate,
      endDate
    } = req.query;

    const query = {};

    if (action) query.action = action;
    if (entityType) query.entityType = entityType;
    if (status) query.status = status;
    if (userId) query.user = userId;
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;

    const logs = await AuditLog.find(query)
      .populate('user', 'name email')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await AuditLog.countDocuments(query);

    res.status(200).json({
      success: true,
      data: logs,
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
 * @desc    Get global settings
 * @route   GET /api/superadmin/settings
 * @access  Private (SUPERADMIN)
 */
exports.getGlobalSettings = async (req, res) => {
  try {
    // In a real application, these would be stored in a Settings collection
    const settings = {
      system: {
        maintenanceMode: false,
        allowRegistration: true,
        requireEmailVerification: false,
        sessionTimeout: 3600,
        maxLoginAttempts: 5
      },
      features: {
        fixtureGeneration: true,
        refereeAssignment: true,
        fixtureClaiming: true,
        dataExport: true,
        notifications: true
      },
      limits: {
        maxLeaguesPerUser: 10,
        maxTeamsPerLeague: 50,
        maxPlayersPerTeam: 30,
        maxFixturesPerDay: 100
      },
      email: {
        enabled: false,
        provider: 'smtp',
        fromAddress: 'noreply@footballleague.com'
      }
    };

    res.status(200).json({
      success: true,
      data: settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Update global settings
 * @route   PUT /api/superadmin/settings
 * @access  Private (SUPERADMIN)
 */
exports.updateGlobalSettings = async (req, res) => {
  try {
    const settings = req.body;

    // In a real application, save to Settings collection
    // For now, just return the updated settings

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'settings_updated',
      entityType: 'system',
      description: 'Global settings updated',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: settings,
      message: 'Settings updated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get database backup info
 * @route   GET /api/superadmin/backup/info
 * @access  Private (SUPERADMIN)
 */
exports.getBackupInfo = async (req, res) => {
  try {
    // In a real application, this would check actual backup files
    const backups = [
      {
        id: '1',
        filename: 'backup_2025_12_04_10_00.gz',
        size: '125 MB',
        date: new Date('2025-12-04T10:00:00'),
        type: 'automatic',
        status: 'completed'
      },
      {
        id: '2',
        filename: 'backup_2025_12_03_10_00.gz',
        size: '123 MB',
        date: new Date('2025-12-03T10:00:00'),
        type: 'automatic',
        status: 'completed'
      }
    ];

    res.status(200).json({
      success: true,
      data: {
        backups,
        lastBackup: backups[0],
        nextScheduled: new Date(Date.now() + 24 * 60 * 60 * 1000),
        autoBackupEnabled: true,
        retentionDays: 30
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
 * @desc    Create database backup
 * @route   POST /api/superadmin/backup/create
 * @access  Private (SUPERADMIN)
 */
exports.createBackup = async (req, res) => {
  try {
    // In a real application, this would trigger actual backup process
    const backup = {
      id: Date.now().toString(),
      filename: `backup_${new Date().toISOString().split('T')[0]}_manual.gz`,
      size: 'Processing...',
      date: new Date(),
      type: 'manual',
      status: 'in_progress'
    };

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'backup_created',
      entityType: 'system',
      description: 'Manual backup initiated',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: backup,
      message: 'Backup initiated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get API keys
 * @route   GET /api/superadmin/api-keys
 * @access  Private (SUPERADMIN)
 */
exports.getApiKeys = async (req, res) => {
  try {
    // In a real application, these would be stored in an ApiKey collection
    const apiKeys = [
      {
        id: '1',
        name: 'Mobile App',
        key: 'sk_live_*********************abc',
        created: new Date('2025-01-01'),
        lastUsed: new Date('2025-12-04'),
        status: 'active',
        permissions: ['read', 'write']
      },
      {
        id: '2',
        name: 'Third Party Integration',
        key: 'sk_live_*********************xyz',
        created: new Date('2025-02-15'),
        lastUsed: new Date('2025-12-03'),
        status: 'active',
        permissions: ['read']
      }
    ];

    res.status(200).json({
      success: true,
      data: apiKeys
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Create API key
 * @route   POST /api/superadmin/api-keys
 * @access  Private (SUPERADMIN)
 */
exports.createApiKey = async (req, res) => {
  try {
    const { name, permissions } = req.body;

    // Generate API key (in real app, use crypto)
    const apiKey = 'sk_live_' + Math.random().toString(36).substring(2, 15) + 
                   Math.random().toString(36).substring(2, 15);

    const newKey = {
      id: Date.now().toString(),
      name,
      key: apiKey,
      created: new Date(),
      lastUsed: null,
      status: 'active',
      permissions: permissions || ['read']
    };

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'api_key_created',
      entityType: 'system',
      description: `API key created: ${name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(201).json({
      success: true,
      data: newKey,
      message: 'API key created successfully. Save it securely as it won\'t be shown again.'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Revoke API key
 * @route   DELETE /api/superadmin/api-keys/:id
 * @access  Private (SUPERADMIN)
 */
exports.revokeApiKey = async (req, res) => {
  try {
    // In a real application, delete from ApiKey collection

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'api_key_revoked',
      entityType: 'system',
      entityId: req.params.id,
      description: 'API key revoked',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'API key revoked successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};
