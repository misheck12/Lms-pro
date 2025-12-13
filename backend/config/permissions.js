const { ROLES } = require('../constants/roles');

/**
 * Complete Permission Matrix for Football League Management System
 * Each permission maps to the minimum role level required
 */

const PERMISSIONS = {
  // ==================== LEAGUE MANAGEMENT ====================
  'league:create': ROLES.SUPERADMIN,
  'league:read': ROLES.VIEWER,
  'league:update': ROLES.LEAGUE_ADMIN,
  'league:delete': ROLES.SUPERADMIN,
  'league:settings': ROLES.LEAGUE_ADMIN,
  
  // ==================== SEASON MANAGEMENT ====================
  'season:create': ROLES.LEAGUE_ADMIN,
  'season:read': ROLES.VIEWER,
  'season:update': ROLES.LEAGUE_ADMIN,
  'season:delete': ROLES.LEAGUE_ADMIN,
  'season:activate': ROLES.LEAGUE_ADMIN,
  
  // ==================== DIVISION MANAGEMENT ====================
  'division:create': ROLES.LEAGUE_ADMIN,
  'division:read': ROLES.VIEWER,
  'division:update': ROLES.LEAGUE_MANAGER,
  'division:delete': ROLES.LEAGUE_ADMIN,
  
  // ==================== ZONE MANAGEMENT ====================
  'zone:create': ROLES.LEAGUE_MANAGER,
  'zone:read': ROLES.VIEWER,
  'zone:update': ROLES.LEAGUE_MANAGER,
  'zone:delete': ROLES.LEAGUE_ADMIN,
  
  // ==================== TEAM MANAGEMENT ====================
  'team:create': ROLES.LEAGUE_MANAGER,
  'team:read': ROLES.VIEWER,
  'team:update': ROLES.TEAM_MANAGER, // Own team only
  'team:update:any': ROLES.LEAGUE_MANAGER, // Any team
  'team:delete': ROLES.LEAGUE_ADMIN,
  
  // ==================== PLAYER/ROSTER MANAGEMENT ====================
  'player:add': ROLES.TEAM_MANAGER,
  'player:read': ROLES.VIEWER,
  'player:update': ROLES.TEAM_MANAGER,
  'player:remove': ROLES.TEAM_MANAGER,
  'player:transfer': ROLES.LEAGUE_MANAGER,
  'player:stats:update': ROLES.DATA_CLERK,
  
  // ==================== FIXTURE MANAGEMENT ====================
  'fixture:create': ROLES.LEAGUE_MANAGER,
  'fixture:read': ROLES.VIEWER,
  'fixture:update': ROLES.LEAGUE_MANAGER,
  'fixture:delete': ROLES.LEAGUE_ADMIN,
  'fixture:reschedule': ROLES.LEAGUE_MANAGER,
  'fixture:cancel': ROLES.LEAGUE_ADMIN,
  
  // ==================== MATCH RESULT MANAGEMENT ====================
  'result:enter': ROLES.DATA_CLERK,
  'result:update': ROLES.REFEREE,
  'result:verify': ROLES.LEAGUE_MANAGER,
  'result:delete': ROLES.LEAGUE_ADMIN,
  
  // ==================== MATCH EVENT MANAGEMENT ====================
  'event:add': ROLES.DATA_CLERK,
  'event:update': ROLES.REFEREE,
  'event:delete': ROLES.LEAGUE_MANAGER,
  
  // ==================== LINEUP MANAGEMENT ====================
  'lineup:submit': ROLES.TEAM_MANAGER,
  'lineup:read': ROLES.VIEWER,
  'lineup:update': ROLES.TEAM_MANAGER,
  'lineup:approve': ROLES.REFEREE,
  
  // ==================== STANDING MANAGEMENT ====================
  'standing:read': ROLES.VIEWER,
  'standing:recalculate': ROLES.LEAGUE_MANAGER,
  'standing:adjust': ROLES.LEAGUE_ADMIN, // Manual adjustments
  
  // ==================== USER MANAGEMENT ====================
  'user:create': ROLES.LEAGUE_ADMIN,
  'user:read': ROLES.LEAGUE_MANAGER,
  'user:read:all': ROLES.LEAGUE_ADMIN,
  'user:update': ROLES.LEAGUE_ADMIN,
  'user:delete': ROLES.SUPERADMIN,
  'user:activate': ROLES.LEAGUE_ADMIN,
  'user:deactivate': ROLES.LEAGUE_ADMIN,
  
  // ==================== ROLE MANAGEMENT ====================
  'role:assign': ROLES.LEAGUE_ADMIN,
  'role:revoke': ROLES.LEAGUE_ADMIN,
  'role:assign:superadmin': ROLES.SUPERADMIN,
  'role:view': ROLES.LEAGUE_MANAGER,
  
  // ==================== NOTIFICATION MANAGEMENT ====================
  'notification:send': ROLES.LEAGUE_MANAGER,
  'notification:send:all': ROLES.LEAGUE_ADMIN,
  'notification:read': ROLES.VIEWER,
  'notification:delete': ROLES.VIEWER, // Own notifications
  
  // ==================== AUDIT LOG ====================
  'audit:read': ROLES.LEAGUE_ADMIN,
  'audit:read:all': ROLES.SUPERADMIN,
  'audit:export': ROLES.SUPERADMIN,
  
  // ==================== REPORTS & ANALYTICS ====================
  'report:view': ROLES.LEAGUE_MANAGER,
  'report:export': ROLES.LEAGUE_ADMIN,
  'analytics:view': ROLES.LEAGUE_MANAGER,
  
  // ==================== SYSTEM SETTINGS ====================
  'settings:view': ROLES.LEAGUE_ADMIN,
  'settings:update': ROLES.LEAGUE_ADMIN,
  'settings:system': ROLES.SUPERADMIN,
};

/**
 * Feature-based permission groups for easier management
 */
const FEATURE_PERMISSIONS = {
  LEAGUE_MANAGEMENT: [
    'league:create',
    'league:read',
    'league:update',
    'league:delete',
    'league:settings'
  ],
  SEASON_MANAGEMENT: [
    'season:create',
    'season:read',
    'season:update',
    'season:delete',
    'season:activate'
  ],
  TEAM_MANAGEMENT: [
    'team:create',
    'team:read',
    'team:update',
    'team:delete',
    'player:add',
    'player:update',
    'player:remove'
  ],
  MATCH_MANAGEMENT: [
    'fixture:create',
    'fixture:update',
    'result:enter',
    'event:add',
    'lineup:submit'
  ],
  USER_MANAGEMENT: [
    'user:create',
    'user:read',
    'user:update',
    'user:delete',
    'role:assign'
  ]
};

/**
 * Check if a role has a specific permission
 */
const hasPermission = (userRole, permission, leagueRole = null) => {
  // Superadmin has all permissions
  if (userRole === ROLES.SUPERADMIN) return true;
  
  // Use league-specific role if provided
  const effectiveRole = leagueRole || userRole;
  
  // Check if permission exists
  const requiredRole = PERMISSIONS[permission];
  if (requiredRole === undefined) {
    console.warn(`Permission '${permission}' not defined`);
    return false;
  }
  
  // Check if user's role meets or exceeds required role
  return effectiveRole >= requiredRole;
};

/**
 * Get all permissions for a role
 */
const getRolePermissions = (role) => {
  return Object.keys(PERMISSIONS).filter(permission => {
    return hasPermission(role, permission);
  });
};

/**
 * Check if user can perform action on specific resource
 */
const canAccessResource = (user, resource, action, resourceOwnerId = null) => {
  const permission = `${resource}:${action}`;
  
  // Check basic permission
  if (!hasPermission(user.role, permission)) {
    return false;
  }
  
  // For team managers, check if they own the resource
  if (user.role === ROLES.TEAM_MANAGER && resourceOwnerId) {
    return user._id.toString() === resourceOwnerId.toString();
  }
  
  return true;
};

module.exports = {
  ROLES,
  PERMISSIONS,
  FEATURE_PERMISSIONS,
  hasPermission,
  getRolePermissions,
  canAccessResource
};
