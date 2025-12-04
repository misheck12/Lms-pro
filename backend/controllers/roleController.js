const User = require('../models/User');
const { ROLES } = require('../constants/roles');
const { getRolePermissions } = require('../config/permissions');
const AuditLog = require('../models/AuditLog');
const { sendNotification } = require('../utils/notificationService');

/**
 * @desc    Get all available roles
 * @route   GET /api/roles
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.getRoles = async (req, res) => {
  try {
    const roles = Object.entries(ROLES).map(([name, value]) => ({
      name,
      value,
      permissions: getRolePermissions(value)
    }));

    res.status(200).json({
      success: true,
      data: roles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get role permissions
 * @route   GET /api/roles/:roleValue/permissions
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.getRolePermissions = async (req, res) => {
  try {
    const roleValue = parseInt(req.params.roleValue);
    const permissions = getRolePermissions(roleValue);

    res.status(200).json({
      success: true,
      data: {
        role: roleValue,
        permissions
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
 * @desc    Assign role to user (global)
 * @route   POST /api/roles/assign
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.assignGlobalRole = async (req, res) => {
  try {
    const { userId, role } = req.body;

    // Validate role value
    if (!Object.values(ROLES).includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role value'
      });
    }

    // Only superadmin can assign superadmin role
    if (role === ROLES.SUPERADMIN && req.user.role !== ROLES.SUPERADMIN) {
      return res.status(403).json({
        success: false,
        error: 'Only superadmin can assign superadmin role'
      });
    }

    // Cannot assign role higher than your own (except superadmin)
    if (role > req.user.role && req.user.role !== ROLES.SUPERADMIN) {
      return res.status(403).json({
        success: false,
        error: 'Cannot assign role higher than your own'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const oldRole = user.role;
    user.role = role;
    await user.save();

    // Log the role change
    await AuditLog.logAction({
      user: req.user._id,
      action: 'role_changed',
      entityType: 'user',
      entityId: userId,
      description: `Role changed from ${oldRole} to ${role}`,
      changes: {
        before: { role: oldRole },
        after: { role }
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    // Send notification to user
    await sendNotification(userId, {
      type: 'role_assigned',
      title: 'Role Updated',
      message: `Your role has been updated to ${user.getRoleName()}`,
      priority: 'high'
    });

    res.status(200).json({
      success: true,
      data: {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        roleName: user.getRoleName()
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
 * @desc    Assign league-specific role to user
 * @route   POST /api/roles/assign-league
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.assignLeagueRole = async (req, res) => {
  try {
    const { userId, leagueId, role } = req.body;

    // Validate role value
    if (!Object.values(ROLES).includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role value'
      });
    }

    // Cannot assign superadmin at league level
    if (role === ROLES.SUPERADMIN) {
      return res.status(400).json({
        success: false,
        error: 'Superadmin role cannot be assigned at league level'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if user already has role in this league
    const existingIndex = user.leagues.findIndex(
      l => l.league.toString() === leagueId.toString()
    );

    if (existingIndex >= 0) {
      // Update existing role
      user.leagues[existingIndex].role = role;
    } else {
      // Add new league role
      user.leagues.push({ league: leagueId, role });
    }

    await user.save();

    // Log the role assignment
    await AuditLog.logAction({
      user: req.user._id,
      action: 'role_changed',
      entityType: 'user',
      entityId: userId,
      description: `League role assigned: ${role} for league ${leagueId}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    // Send notification
    const League = require('../models/League');
    const league = await League.findById(leagueId);
    
    await sendNotification(userId, {
      type: 'role_assigned',
      title: 'League Role Assigned',
      message: `You have been assigned ${user.getRoleName()} role in ${league?.name || 'league'}`,
      priority: 'high',
      relatedEntity: {
        entityType: 'league',
        entityId: leagueId
      }
    });

    res.status(200).json({
      success: true,
      data: {
        userId: user._id,
        leagueId,
        role,
        roleName: user.getRoleName()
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
 * @desc    Revoke league-specific role from user
 * @route   DELETE /api/roles/revoke-league
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.revokeLeagueRole = async (req, res) => {
  try {
    const { userId, leagueId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Remove league role
    user.leagues = user.leagues.filter(
      l => l.league.toString() !== leagueId.toString()
    );

    await user.save();

    // Log the revocation
    await AuditLog.logAction({
      user: req.user._id,
      action: 'role_changed',
      entityType: 'user',
      entityId: userId,
      description: `League role revoked for league ${leagueId}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'League role revoked successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get users by role
 * @route   GET /api/roles/:roleValue/users
 * @access  Private (LEAGUE_ADMIN+)
 */
exports.getUsersByRole = async (req, res) => {
  try {
    const roleValue = parseInt(req.params.roleValue);
    
    const users = await User.find({ role: roleValue })
      .select('-password')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get user's effective permissions
 * @route   GET /api/roles/my-permissions
 * @access  Private
 */
exports.getMyPermissions = async (req, res) => {
  try {
    const permissions = getRolePermissions(req.user.role);
    
    // Get league-specific permissions
    const leaguePermissions = {};
    if (req.user.leagues && req.user.leagues.length > 0) {
      for (const league of req.user.leagues) {
        leaguePermissions[league.league] = getRolePermissions(league.role);
      }
    }

    res.status(200).json({
      success: true,
      data: {
        globalRole: req.user.role,
        globalRoleName: req.user.getRoleName(),
        globalPermissions: permissions,
        leaguePermissions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
