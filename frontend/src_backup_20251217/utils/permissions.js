// Role constants (must match backend)
export const ROLES = {
  SUPERADMIN: 100,
  LEAGUE_ADMIN: 80,
  LEAGUE_MANAGER: 60,
  TEAM_MANAGER: 40,
  REFEREE: 30,
  DATA_CLERK: 20,
  VIEWER: 0
};

export const ROLE_NAMES = {
  100: 'Super Admin',
  80: 'League Admin',
  60: 'League Manager',
  40: 'Team Manager',
  30: 'Referee',
  20: 'Data Clerk',
  0: 'Viewer'
};

// Permission definitions (must match backend)
export const PERMISSIONS = {
  // League
  'league:create': ROLES.SUPERADMIN,
  'league:read': ROLES.VIEWER,
  'league:update': ROLES.LEAGUE_ADMIN,
  'league:delete': ROLES.SUPERADMIN,
  
  // Season
  'season:create': ROLES.LEAGUE_ADMIN,
  'season:read': ROLES.VIEWER,
  'season:update': ROLES.LEAGUE_ADMIN,
  'season:delete': ROLES.LEAGUE_ADMIN,
  
  // Team
  'team:create': ROLES.LEAGUE_MANAGER,
  'team:read': ROLES.VIEWER,
  'team:update': ROLES.TEAM_MANAGER,
  'team:delete': ROLES.LEAGUE_ADMIN,
  
  // Player
  'player:add': ROLES.TEAM_MANAGER,
  'player:update': ROLES.TEAM_MANAGER,
  'player:remove': ROLES.TEAM_MANAGER,
  
  // Fixture
  'fixture:create': ROLES.LEAGUE_MANAGER,
  'fixture:read': ROLES.VIEWER,
  'fixture:update': ROLES.LEAGUE_MANAGER,
  
  // Result
  'result:enter': ROLES.DATA_CLERK,
  'result:update': ROLES.REFEREE,
  'result:verify': ROLES.LEAGUE_MANAGER,
  'result:delete': ROLES.LEAGUE_ADMIN,
  
  // Event
  'event:add': ROLES.DATA_CLERK,
  'event:update': ROLES.REFEREE,
  'event:delete': ROLES.LEAGUE_MANAGER,
  
  // User
  'user:create': ROLES.LEAGUE_ADMIN,
  'user:update': ROLES.LEAGUE_ADMIN,
  'role:assign': ROLES.LEAGUE_ADMIN
};

/**
 * Check if user has permission
 */
export const hasPermission = (userRole, permission) => {
  if (userRole === ROLES.SUPERADMIN) return true;
  const requiredRole = PERMISSIONS[permission];
  return requiredRole !== undefined && userRole >= requiredRole;
};

/**
 * Check if user has minimum role
 */
export const hasRole = (userRole, minRole) => {
  return userRole >= minRole;
};

/**
 * Get role name from value
 */
export const getRoleName = (roleValue) => {
  return ROLE_NAMES[roleValue] || 'Unknown';
};

/**
 * Get all permissions for a role
 */
export const getRolePermissions = (role) => {
  return Object.keys(PERMISSIONS).filter(permission => {
    return hasPermission(role, permission);
  });
};
