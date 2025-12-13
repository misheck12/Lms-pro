import { ROLES } from './permissions';

/**
 * Component Registry
 * Central registry for all components with their permission requirements
 */

// Component Types
export const COMPONENT_TYPES = {
  PAGE: 'page',
  WIDGET: 'widget',
  ACTION: 'action',
  MENU_ITEM: 'menu_item',
  FEATURE: 'feature',
  SECTION: 'section'
};

// Component Categories
export const COMPONENT_CATEGORIES = {
  DASHBOARD: 'dashboard',
  LEAGUE: 'league',
  TEAM: 'team',
  FIXTURE: 'fixture',
  REFEREE: 'referee',
  STATISTICS: 'statistics',
  ADMIN: 'admin',
  USER: 'user'
};

/**
 * Central Component Registry
 * Each component has:
 * - id: unique identifier
 * - name: display name
 * - type: component type
 * - category: component category
 * - minRole: minimum role required (optional)
 * - permissions: array of required permissions (optional)
 * - requireAll: if true, all permissions required; if false, any permission (default: false)
 * - path: route path (for pages)
 * - icon: icon component name (optional)
 * - description: component description
 * - enabled: whether component is enabled (default: true)
 */
export const COMPONENT_REGISTRY = {
  // ==================== PAGES ====================
  
  // Dashboard
  dashboard: {
    id: 'dashboard',
    name: 'Dashboard',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.DASHBOARD,
    minRole: ROLES.VIEWER,
    path: '/leagues',
    icon: 'Dashboard',
    description: 'Main dashboard with overview',
    enabled: false
  },

  // League Pages
  leagueList: {
    id: 'leagueList',
    name: 'League List',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.LEAGUE,
    minRole: ROLES.VIEWER,
    permissions: ['league:read'],
    path: '/leagues',
    icon: 'SportsSoccer',
    description: 'View all leagues',
    enabled: true
  },

  leagueCreate: {
    id: 'leagueCreate',
    name: 'Create League',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.LEAGUE,
    minRole: ROLES.SUPERADMIN,
    permissions: ['league:create'],
    path: '/leagues/create',
    icon: 'Add',
    description: 'Create new league',
    enabled: true
  },

  leagueEdit: {
    id: 'leagueEdit',
    name: 'Edit League',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.LEAGUE,
    minRole: ROLES.LEAGUE_ADMIN,
    permissions: ['league:update'],
    path: '/leagues/:id/edit',
    icon: 'Edit',
    description: 'Edit league details',
    enabled: true
  },

  // Team Pages
  teamList: {
    id: 'teamList',
    name: 'Teams',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.TEAM,
    minRole: ROLES.VIEWER,
    permissions: ['team:read'],
    path: '/teams',
    icon: 'Groups',
    description: 'View all teams',
    enabled: true
  },

  teamCreate: {
    id: 'teamCreate',
    name: 'Create Team',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.TEAM,
    minRole: ROLES.LEAGUE_MANAGER,
    permissions: ['team:create'],
    path: '/teams/create',
    icon: 'Add',
    description: 'Create new team',
    enabled: true
  },

  teamManage: {
    id: 'teamManage',
    name: 'Manage Team',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.TEAM,
    minRole: ROLES.TEAM_MANAGER,
    permissions: ['team:update'],
    path: '/teams/:id/manage',
    icon: 'Edit',
    description: 'Manage team roster',
    enabled: true
  },

  // Fixture Pages
  fixtureList: {
    id: 'fixtureList',
    name: 'Fixtures',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.FIXTURE,
    minRole: ROLES.VIEWER,
    permissions: ['fixture:read'],
    path: '/fixtures',
    icon: 'CalendarMonth',
    description: 'View all fixtures',
    enabled: true
  },

  fixtureGenerate: {
    id: 'fixtureGenerate',
    name: 'Generate Fixtures',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.FIXTURE,
    minRole: ROLES.LEAGUE_MANAGER,
    permissions: ['fixture:create'],
    path: '/fixtures/generate',
    icon: 'Schedule',
    description: 'Generate fixture schedule',
    enabled: true
  },

  matchResult: {
    id: 'matchResult',
    name: 'Match Result',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.FIXTURE,
    minRole: ROLES.DATA_CLERK,
    permissions: ['result:enter'],
    path: '/fixtures/:id/result',
    icon: 'SportsScore',
    description: 'Enter match results',
    enabled: true
  },

  // Referee Pages
  refereeList: {
    id: 'refereeList',
    name: 'Referees',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.VIEWER,
    path: '/referees',
    icon: 'SportsScore',
    description: 'View all referees',
    enabled: true
  },

  refereeProfile: {
    id: 'refereeProfile',
    name: 'Referee Profile',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.VIEWER,
    path: '/referees/:id',
    icon: 'Person',
    description: 'View referee profile',
    enabled: true
  },

  availableFixtures: {
    id: 'availableFixtures',
    name: 'Available Fixtures',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.REFEREE,
    path: '/referees/available-fixtures',
    icon: 'CheckCircle',
    description: 'Claim available fixtures',
    enabled: true
  },

  // Statistics Pages
  statistics: {
    id: 'statistics',
    name: 'Statistics',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.STATISTICS,
    minRole: ROLES.VIEWER,
    path: '/statistics',
    icon: 'Assessment',
    description: 'View statistics and reports',
    enabled: true
  },

  standings: {
    id: 'standings',
    name: 'Standings',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.STATISTICS,
    minRole: ROLES.VIEWER,
    path: '/standings/:divisionId',
    icon: 'EmojiEvents',
    description: 'View league standings',
    enabled: true
  },

  // Admin Pages
  roleManagement: {
    id: 'roleManagement',
    name: 'Role Management',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.ADMIN,
    minRole: ROLES.LEAGUE_ADMIN,
    permissions: ['role:assign'],
    path: '/admin/roles',
    icon: 'AdminPanelSettings',
    description: 'Manage user roles',
    enabled: true
  },

  permissionMatrix: {
    id: 'permissionMatrix',
    name: 'Permission Matrix',
    type: COMPONENT_TYPES.PAGE,
    category: COMPONENT_CATEGORIES.ADMIN,
    minRole: ROLES.LEAGUE_MANAGER,
    path: '/admin/permissions',
    icon: 'Security',
    description: 'View permission matrix',
    enabled: true
  },

  // ==================== WIDGETS ====================

  statsCards: {
    id: 'statsCards',
    name: 'Statistics Cards',
    type: COMPONENT_TYPES.WIDGET,
    category: COMPONENT_CATEGORIES.DASHBOARD,
    minRole: ROLES.VIEWER,
    description: 'Dashboard statistics cards',
    enabled: true
  },

  quickActions: {
    id: 'quickActions',
    name: 'Quick Actions',
    type: COMPONENT_TYPES.WIDGET,
    category: COMPONENT_CATEGORIES.DASHBOARD,
    minRole: ROLES.VIEWER,
    description: 'Quick action buttons',
    enabled: true
  },

  notificationsWidget: {
    id: 'notificationsWidget',
    name: 'Notifications',
    type: COMPONENT_TYPES.WIDGET,
    category: COMPONENT_CATEGORIES.DASHBOARD,
    minRole: ROLES.VIEWER,
    description: 'Notification center widget',
    enabled: true
  },

  upcomingMatches: {
    id: 'upcomingMatches',
    name: 'Upcoming Matches',
    type: COMPONENT_TYPES.WIDGET,
    category: COMPONENT_CATEGORIES.DASHBOARD,
    minRole: ROLES.VIEWER,
    description: 'Upcoming matches widget',
    enabled: true
  },

  recentActivity: {
    id: 'recentActivity',
    name: 'Recent Activity',
    type: COMPONENT_TYPES.WIDGET,
    category: COMPONENT_CATEGORIES.DASHBOARD,
    minRole: ROLES.VIEWER,
    description: 'Recent activity feed',
    enabled: true
  },

  leagueStandings: {
    id: 'leagueStandings',
    name: 'League Standings',
    type: COMPONENT_TYPES.WIDGET,
    category: COMPONENT_CATEGORIES.STATISTICS,
    minRole: ROLES.VIEWER,
    description: 'League standings table',
    enabled: true
  },

  topScorers: {
    id: 'topScorers',
    name: 'Top Scorers',
    type: COMPONENT_TYPES.WIDGET,
    category: COMPONENT_CATEGORIES.STATISTICS,
    minRole: ROLES.VIEWER,
    description: 'Top scorers leaderboard',
    enabled: true
  },

  teamPerformance: {
    id: 'teamPerformance',
    name: 'Team Performance',
    type: COMPONENT_TYPES.WIDGET,
    category: COMPONENT_CATEGORIES.TEAM,
    minRole: ROLES.TEAM_MANAGER,
    description: 'Team performance metrics',
    enabled: true
  },

  refereeAssignments: {
    id: 'refereeAssignments',
    name: 'Referee Assignments',
    type: COMPONENT_TYPES.WIDGET,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.REFEREE,
    description: 'Referee assignment list',
    enabled: true
  },

  // ==================== ACTIONS ====================

  createLeagueAction: {
    id: 'createLeagueAction',
    name: 'Create League',
    type: COMPONENT_TYPES.ACTION,
    category: COMPONENT_CATEGORIES.LEAGUE,
    minRole: ROLES.SUPERADMIN,
    permissions: ['league:create'],
    icon: 'Add',
    description: 'Create new league action',
    enabled: true
  },

  generateFixturesAction: {
    id: 'generateFixturesAction',
    name: 'Generate Fixtures',
    type: COMPONENT_TYPES.ACTION,
    category: COMPONENT_CATEGORIES.FIXTURE,
    minRole: ROLES.LEAGUE_MANAGER,
    permissions: ['fixture:create'],
    icon: 'Schedule',
    description: 'Generate fixtures action',
    enabled: true
  },

  assignRefereeAction: {
    id: 'assignRefereeAction',
    name: 'Assign Referee',
    type: COMPONENT_TYPES.ACTION,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.LEAGUE_MANAGER,
    permissions: ['fixture:update'],
    icon: 'PersonAdd',
    description: 'Assign referee to fixture',
    enabled: true
  },

  enterResultAction: {
    id: 'enterResultAction',
    name: 'Enter Result',
    type: COMPONENT_TYPES.ACTION,
    category: COMPONENT_CATEGORIES.FIXTURE,
    minRole: ROLES.DATA_CLERK,
    permissions: ['result:enter'],
    icon: 'Edit',
    description: 'Enter match result',
    enabled: true
  },

  claimFixtureAction: {
    id: 'claimFixtureAction',
    name: 'Claim Fixture',
    type: COMPONENT_TYPES.ACTION,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.REFEREE,
    icon: 'CheckCircle',
    description: 'Claim available fixture',
    enabled: true
  },

  manageTeamAction: {
    id: 'manageTeamAction',
    name: 'Manage Team',
    type: COMPONENT_TYPES.ACTION,
    category: COMPONENT_CATEGORIES.TEAM,
    minRole: ROLES.TEAM_MANAGER,
    permissions: ['team:update'],
    icon: 'Edit',
    description: 'Manage team roster',
    enabled: true
  },

  exportDataAction: {
    id: 'exportDataAction',
    name: 'Export Data',
    type: COMPONENT_TYPES.ACTION,
    category: COMPONENT_CATEGORIES.ADMIN,
    minRole: ROLES.LEAGUE_MANAGER,
    icon: 'Download',
    description: 'Export data to file',
    enabled: true
  },

  // ==================== MENU ITEMS ====================

  dashboardMenu: {
    id: 'dashboardMenu',
    name: 'Dashboard',
    type: COMPONENT_TYPES.MENU_ITEM,
    category: COMPONENT_CATEGORIES.DASHBOARD,
    minRole: ROLES.VIEWER,
    path: '/dashboard',
    icon: 'Dashboard',
    description: 'Dashboard menu item',
    order: 1,
    enabled: true
  },

  leaguesMenu: {
    id: 'leaguesMenu',
    name: 'Leagues',
    type: COMPONENT_TYPES.MENU_ITEM,
    category: COMPONENT_CATEGORIES.LEAGUE,
    minRole: ROLES.VIEWER,
    path: '/leagues',
    icon: 'SportsSoccer',
    description: 'Leagues menu item',
    order: 2,
    enabled: true
  },

  teamsMenu: {
    id: 'teamsMenu',
    name: 'Teams',
    type: COMPONENT_TYPES.MENU_ITEM,
    category: COMPONENT_CATEGORIES.TEAM,
    minRole: ROLES.VIEWER,
    path: '/teams',
    icon: 'Groups',
    description: 'Teams menu item',
    order: 3,
    enabled: true
  },

  fixturesMenu: {
    id: 'fixturesMenu',
    name: 'Fixtures',
    type: COMPONENT_TYPES.MENU_ITEM,
    category: COMPONENT_CATEGORIES.FIXTURE,
    minRole: ROLES.VIEWER,
    path: '/fixtures',
    icon: 'CalendarMonth',
    description: 'Fixtures menu item',
    order: 4,
    enabled: true
  },

  refereesMenu: {
    id: 'refereesMenu',
    name: 'Referees',
    type: COMPONENT_TYPES.MENU_ITEM,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.VIEWER,
    path: '/referees',
    icon: 'SportsScore',
    description: 'Referees menu item',
    order: 5,
    enabled: true
  },

  availableFixturesMenu: {
    id: 'availableFixturesMenu',
    name: 'Available Fixtures',
    type: COMPONENT_TYPES.MENU_ITEM,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.REFEREE,
    path: '/referees/available-fixtures',
    icon: 'CheckCircle',
    description: 'Available fixtures menu item',
    order: 6,
    enabled: true
  },

  statisticsMenu: {
    id: 'statisticsMenu',
    name: 'Statistics',
    type: COMPONENT_TYPES.MENU_ITEM,
    category: COMPONENT_CATEGORIES.STATISTICS,
    minRole: ROLES.VIEWER,
    path: '/statistics',
    icon: 'Assessment',
    description: 'Statistics menu item',
    order: 7,
    enabled: true
  },

  adminMenu: {
    id: 'adminMenu',
    name: 'Admin',
    type: COMPONENT_TYPES.MENU_ITEM,
    category: COMPONENT_CATEGORIES.ADMIN,
    minRole: ROLES.LEAGUE_MANAGER,
    path: '/admin',
    icon: 'AdminPanelSettings',
    description: 'Admin menu item',
    order: 8,
    enabled: true
  },

  // ==================== FEATURES ====================

  fixtureGeneration: {
    id: 'fixtureGeneration',
    name: 'Fixture Generation',
    type: COMPONENT_TYPES.FEATURE,
    category: COMPONENT_CATEGORIES.FIXTURE,
    minRole: ROLES.LEAGUE_MANAGER,
    permissions: ['fixture:create'],
    description: 'Automatic fixture generation',
    enabled: true
  },

  refereeAssignment: {
    id: 'refereeAssignment',
    name: 'Referee Assignment',
    type: COMPONENT_TYPES.FEATURE,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.LEAGUE_MANAGER,
    permissions: ['fixture:update'],
    description: 'Referee assignment system',
    enabled: true
  },

  fixtureClaiming: {
    id: 'fixtureClaiming',
    name: 'Fixture Claiming',
    type: COMPONENT_TYPES.FEATURE,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.REFEREE,
    description: 'Referee fixture claiming',
    enabled: true
  },

  resultVerification: {
    id: 'resultVerification',
    name: 'Result Verification',
    type: COMPONENT_TYPES.FEATURE,
    category: COMPONENT_CATEGORIES.FIXTURE,
    minRole: ROLES.LEAGUE_MANAGER,
    permissions: ['result:verify'],
    description: 'Match result verification',
    enabled: true
  },

  standingsCalculation: {
    id: 'standingsCalculation',
    name: 'Standings Calculation',
    type: COMPONENT_TYPES.FEATURE,
    category: COMPONENT_CATEGORIES.STATISTICS,
    minRole: ROLES.VIEWER,
    description: 'Automatic standings calculation',
    enabled: true
  },

  dataExport: {
    id: 'dataExport',
    name: 'Data Export',
    type: COMPONENT_TYPES.FEATURE,
    category: COMPONENT_CATEGORIES.ADMIN,
    minRole: ROLES.LEAGUE_MANAGER,
    description: 'Export data to various formats',
    enabled: true
  },

  // ==================== SECTIONS ====================

  leagueManagementSection: {
    id: 'leagueManagementSection',
    name: 'League Management',
    type: COMPONENT_TYPES.SECTION,
    category: COMPONENT_CATEGORIES.LEAGUE,
    minRole: ROLES.LEAGUE_ADMIN,
    permissions: ['league:update'],
    description: 'League management section',
    enabled: true
  },

  teamRosterSection: {
    id: 'teamRosterSection',
    name: 'Team Roster',
    type: COMPONENT_TYPES.SECTION,
    category: COMPONENT_CATEGORIES.TEAM,
    minRole: ROLES.TEAM_MANAGER,
    permissions: ['player:add', 'player:update'],
    requireAll: false,
    description: 'Team roster management section',
    enabled: true
  },

  matchEventsSection: {
    id: 'matchEventsSection',
    name: 'Match Events',
    type: COMPONENT_TYPES.SECTION,
    category: COMPONENT_CATEGORIES.FIXTURE,
    minRole: ROLES.DATA_CLERK,
    permissions: ['event:add'],
    description: 'Match events section',
    enabled: true
  },

  refereePerformanceSection: {
    id: 'refereePerformanceSection',
    name: 'Referee Performance',
    type: COMPONENT_TYPES.SECTION,
    category: COMPONENT_CATEGORIES.REFEREE,
    minRole: ROLES.LEAGUE_MANAGER,
    description: 'Referee performance metrics',
    enabled: true
  },

  adminControlsSection: {
    id: 'adminControlsSection',
    name: 'Admin Controls',
    type: COMPONENT_TYPES.SECTION,
    category: COMPONENT_CATEGORIES.ADMIN,
    minRole: ROLES.LEAGUE_ADMIN,
    permissions: ['user:create', 'role:assign'],
    requireAll: false,
    description: 'Administrative controls',
    enabled: true
  }
};

/**
 * Get component by ID
 */
export const getComponent = (componentId) => {
  return COMPONENT_REGISTRY[componentId];
};

/**
 * Get all components
 */
export const getAllComponents = () => {
  return Object.values(COMPONENT_REGISTRY);
};

/**
 * Get components by type
 */
export const getComponentsByType = (type) => {
  return Object.values(COMPONENT_REGISTRY).filter(
    component => component.type === type && component.enabled
  );
};

/**
 * Get components by category
 */
export const getComponentsByCategory = (category) => {
  return Object.values(COMPONENT_REGISTRY).filter(
    component => component.category === category && component.enabled
  );
};

/**
 * Get components by type and category
 */
export const getComponentsByTypeAndCategory = (type, category) => {
  return Object.values(COMPONENT_REGISTRY).filter(
    component => 
      component.type === type && 
      component.category === category && 
      component.enabled
  );
};

/**
 * Get menu items sorted by order
 */
export const getMenuItems = () => {
  return getComponentsByType(COMPONENT_TYPES.MENU_ITEM)
    .sort((a, b) => (a.order || 999) - (b.order || 999));
};

/**
 * Get pages
 */
export const getPages = () => {
  return getComponentsByType(COMPONENT_TYPES.PAGE);
};

/**
 * Get widgets
 */
export const getWidgets = () => {
  return getComponentsByType(COMPONENT_TYPES.WIDGET);
};

/**
 * Get actions
 */
export const getActions = () => {
  return getComponentsByType(COMPONENT_TYPES.ACTION);
};

/**
 * Get features
 */
export const getFeatures = () => {
  return getComponentsByType(COMPONENT_TYPES.FEATURE);
};

/**
 * Get sections
 */
export const getSections = () => {
  return getComponentsByType(COMPONENT_TYPES.SECTION);
};
