import { ROLES } from './permissions';

/**
 * Get the appropriate dashboard route based on user role
 * @param {number} userRole - The user's role value
 * @returns {string} - The dashboard route path
 */
export const getRoleDashboard = (userRole) => {
  console.log('getRoleDashboard called with:', userRole, 'Type:', typeof userRole);
  const role = Number(userRole);
  console.log('Converted role:', role);
  switch (role) {
    case ROLES.SUPERADMIN:
      return '/superadmin';
    
    case ROLES.LEAGUE_ADMIN:
      return '/league-admin';
    
    case ROLES.LEAGUE_MANAGER:
      return '/league-manager';
    
    case ROLES.TEAM_MANAGER:
      return '/team-manager';
    
    case ROLES.REFEREE:
      return '/referee-dashboard';
    
    case ROLES.DATA_CLERK:
      return '/data-clerk';
    
    case ROLES.VIEWER:
    default:
      return '/viewer';
  }
};

/**
 * Get dashboard name based on user role
 * @param {number} userRole - The user's role value
 * @returns {string} - The dashboard name
 */
export const getRoleDashboardName = (userRole) => {
  switch (userRole) {
    case ROLES.SUPERADMIN:
      return 'Super Admin Dashboard';
    
    case ROLES.LEAGUE_ADMIN:
      return 'League Admin Dashboard';
    
    case ROLES.LEAGUE_MANAGER:
      return 'League Manager Dashboard';
    
    case ROLES.TEAM_MANAGER:
      return 'Team Manager Dashboard';
    
    case ROLES.REFEREE:
      return 'Referee Dashboard';
    
    case ROLES.DATA_CLERK:
      return 'Data Clerk Dashboard';
    
    case ROLES.VIEWER:
    default:
      return 'Viewer Dashboard';
  }
};
