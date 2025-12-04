const { hasPermission, canAccessResource } = require('../config/permissions');
const { ROLES } = require('../constants/roles');

/**
 * Middleware to check if user has required permission
 * Usage: router.get('/path', protect, requirePermission('resource:action'), controller)
 */
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    // Get league-specific role if applicable
    const leagueId = req.params.leagueId || req.body.league || req.query.leagueId;
    let leagueRole = null;

    if (leagueId && req.user.leagues) {
      const leagueAssignment = req.user.leagues.find(
        l => l.league.toString() === leagueId.toString()
      );
      leagueRole = leagueAssignment?.role;
    }

    if (!hasPermission(req.user.role, permission, leagueRole)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        required: permission,
        userRole: req.user.role
      });
    }

    next();
  };
};

/**
 * Middleware to check multiple permissions (user needs at least one)
 */
const requireAnyPermission = (...permissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const hasAnyPermission = permissions.some(permission =>
      hasPermission(req.user.role, permission)
    );

    if (!hasAnyPermission) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        required: permissions
      });
    }

    next();
  };
};

/**
 * Middleware to check if user has minimum role level
 */
const requireRole = (minRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    if (req.user.role < minRole) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient role level',
        required: minRole,
        current: req.user.role
      });
    }

    next();
  };
};

/**
 * Middleware to check resource ownership
 * For team managers to access only their own resources
 */
const requireOwnership = (resourceModel, resourceIdParam = 'id') => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    // Superadmin and league admins bypass ownership check
    if (req.user.role >= ROLES.LEAGUE_ADMIN) {
      return next();
    }

    try {
      const Model = require(`../models/${resourceModel}`);
      const resourceId = req.params[resourceIdParam];
      const resource = await Model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({
          success: false,
          error: `${resourceModel} not found`
        });
      }

      // Check if user is the manager/owner
      const isOwner = resource.manager?.toString() === req.user._id.toString() ||
                     resource.createdBy?.toString() === req.user._id.toString();

      if (!isOwner) {
        return res.status(403).json({
          success: false,
          error: 'You can only access your own resources'
        });
      }

      // Attach resource to request for use in controller
      req.resource = resource;
      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  };
};

/**
 * Middleware to check league-specific permissions
 */
const requireLeaguePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const leagueId = req.params.leagueId || req.body.league || req.query.leagueId;

    if (!leagueId) {
      return res.status(400).json({
        success: false,
        error: 'League ID required'
      });
    }

    // Superadmin has access to all leagues
    if (req.user.role === ROLES.SUPERADMIN) {
      return next();
    }

    // Check league-specific role
    const leagueAssignment = req.user.leagues?.find(
      l => l.league.toString() === leagueId.toString()
    );

    if (!leagueAssignment) {
      return res.status(403).json({
        success: false,
        error: 'You do not have access to this league'
      });
    }

    if (!hasPermission(leagueAssignment.role, permission)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions for this league',
        required: permission
      });
    }

    next();
  };
};

/**
 * Middleware to log permission checks for audit
 */
const auditPermissionCheck = (action) => {
  return (req, res, next) => {
    const AuditLog = require('../models/AuditLog');
    
    // Log the permission check attempt
    AuditLog.logAction({
      user: req.user?._id,
      action: 'permission_check',
      entityType: 'system',
      description: `Permission check for ${action}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success',
      metadata: {
        action,
        path: req.path,
        method: req.method
      }
    }).catch(err => console.error('Audit log error:', err));

    next();
  };
};

module.exports = {
  requirePermission,
  requireAnyPermission,
  requireRole,
  requireOwnership,
  requireLeaguePermission,
  auditPermissionCheck
};
