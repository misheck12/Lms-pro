import { hasPermission, hasRole } from './permissions';

/**
 * Component Filtering Utilities
 * Filter components based on user role and permissions
 */

/**
 * Check if user has access to a component
 * @param {Object} component - Component from registry
 * @param {number} userRole - User's role value
 * @param {Function} permissionChecker - Optional custom permission checker
 * @returns {boolean} - Whether user has access
 */
export const hasComponentAccess = (component, userRole, permissionChecker = hasPermission) => {
  if (!component || !component.enabled) {
    return false;
  }

  // Check minimum role requirement
  if (component.minRole !== undefined && !hasRole(userRole, component.minRole)) {
    return false;
  }

  // Check permissions if specified
  if (component.permissions && component.permissions.length > 0) {
    const requireAll = component.requireAll || false;

    if (requireAll) {
      // User must have ALL permissions
      return component.permissions.every(permission => 
        permissionChecker(userRole, permission)
      );
    } else {
      // User must have AT LEAST ONE permission
      return component.permissions.some(permission => 
        permissionChecker(userRole, permission)
      );
    }
  }

  // If no specific permissions required, role check is sufficient
  return true;
};

/**
 * Filter components by user access
 * @param {Array} components - Array of components
 * @param {number} userRole - User's role value
 * @returns {Array} - Filtered components
 */
export const filterComponentsByAccess = (components, userRole) => {
  return components.filter(component => hasComponentAccess(component, userRole));
};

/**
 * Filter components by multiple criteria
 * @param {Array} components - Array of components
 * @param {Object} filters - Filter criteria
 * @returns {Array} - Filtered components
 */
export const filterComponents = (components, filters = {}) => {
  let filtered = [...components];

  // Filter by user role
  if (filters.userRole !== undefined) {
    filtered = filterComponentsByAccess(filtered, filters.userRole);
  }

  // Filter by type
  if (filters.type) {
    filtered = filtered.filter(c => c.type === filters.type);
  }

  // Filter by category
  if (filters.category) {
    filtered = filtered.filter(c => c.category === filters.category);
  }

  // Filter by enabled status
  if (filters.enabled !== undefined) {
    filtered = filtered.filter(c => c.enabled === filters.enabled);
  }

  // Filter by custom predicate
  if (filters.predicate && typeof filters.predicate === 'function') {
    filtered = filtered.filter(filters.predicate);
  }

  // Sort if comparator provided
  if (filters.sort && typeof filters.sort === 'function') {
    filtered.sort(filters.sort);
  }

  return filtered;
};

/**
 * Group components by category
 * @param {Array} components - Array of components
 * @returns {Object} - Components grouped by category
 */
export const groupComponentsByCategory = (components) => {
  return components.reduce((groups, component) => {
    const category = component.category || 'uncategorized';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(component);
    return groups;
  }, {});
};

/**
 * Group components by type
 * @param {Array} components - Array of components
 * @returns {Object} - Components grouped by type
 */
export const groupComponentsByType = (components) => {
  return components.reduce((groups, component) => {
    const type = component.type || 'unknown';
    if (!groups[type]) {
      groups[type] = [];
    }
    groups[type].push(component);
    return groups;
  }, {});
};

/**
 * Get accessible menu items for user
 * @param {Array} menuItems - Array of menu items
 * @param {number} userRole - User's role value
 * @returns {Array} - Accessible menu items sorted by order
 */
export const getAccessibleMenuItems = (menuItems, userRole) => {
  return filterComponentsByAccess(menuItems, userRole)
    .sort((a, b) => (a.order || 999) - (b.order || 999));
};

/**
 * Get accessible actions for user
 * @param {Array} actions - Array of actions
 * @param {number} userRole - User's role value
 * @param {string} category - Optional category filter
 * @returns {Array} - Accessible actions
 */
export const getAccessibleActions = (actions, userRole, category = null) => {
  let filtered = filterComponentsByAccess(actions, userRole);
  
  if (category) {
    filtered = filtered.filter(action => action.category === category);
  }
  
  return filtered;
};

/**
 * Get accessible widgets for user
 * @param {Array} widgets - Array of widgets
 * @param {number} userRole - User's role value
 * @param {string} category - Optional category filter
 * @returns {Array} - Accessible widgets
 */
export const getAccessibleWidgets = (widgets, userRole, category = null) => {
  let filtered = filterComponentsByAccess(widgets, userRole);
  
  if (category) {
    filtered = filtered.filter(widget => widget.category === category);
  }
  
  return filtered;
};

/**
 * Get accessible pages for user
 * @param {Array} pages - Array of pages
 * @param {number} userRole - User's role value
 * @returns {Array} - Accessible pages
 */
export const getAccessiblePages = (pages, userRole) => {
  return filterComponentsByAccess(pages, userRole);
};

/**
 * Get accessible features for user
 * @param {Array} features - Array of features
 * @param {number} userRole - User's role value
 * @returns {Array} - Accessible features
 */
export const getAccessibleFeatures = (features, userRole) => {
  return filterComponentsByAccess(features, userRole);
};

/**
 * Get accessible sections for user
 * @param {Array} sections - Array of sections
 * @param {number} userRole - User's role value
 * @returns {Array} - Accessible sections
 */
export const getAccessibleSections = (sections, userRole) => {
  return filterComponentsByAccess(sections, userRole);
};

/**
 * Check if user can access a specific component by ID
 * @param {string} componentId - Component ID
 * @param {Object} registry - Component registry
 * @param {number} userRole - User's role value
 * @returns {boolean} - Whether user has access
 */
export const canAccessComponent = (componentId, registry, userRole) => {
  const component = registry[componentId];
  return component ? hasComponentAccess(component, userRole) : false;
};

/**
 * Get component access details
 * @param {Object} component - Component from registry
 * @param {number} userRole - User's role value
 * @returns {Object} - Access details
 */
export const getComponentAccessDetails = (component, userRole) => {
  const hasAccess = hasComponentAccess(component, userRole);
  
  const details = {
    hasAccess,
    component: component.id,
    checks: {
      enabled: component.enabled,
      roleCheck: component.minRole !== undefined ? hasRole(userRole, component.minRole) : true,
      permissionCheck: true
    },
    reasons: []
  };

  if (!component.enabled) {
    details.reasons.push('Component is disabled');
  }

  if (component.minRole !== undefined && !hasRole(userRole, component.minRole)) {
    details.reasons.push(`Requires minimum role: ${component.minRole}`);
  }

  if (component.permissions && component.permissions.length > 0) {
    const requireAll = component.requireAll || false;
    const permissionResults = component.permissions.map(permission => ({
      permission,
      hasPermission: hasPermission(userRole, permission)
    }));

    details.checks.permissionCheck = requireAll
      ? permissionResults.every(r => r.hasPermission)
      : permissionResults.some(r => r.hasPermission);

    if (!details.checks.permissionCheck) {
      const missingPermissions = permissionResults
        .filter(r => !r.hasPermission)
        .map(r => r.permission);
      
      details.reasons.push(
        requireAll
          ? `Missing required permissions: ${missingPermissions.join(', ')}`
          : `Missing any of required permissions: ${component.permissions.join(', ')}`
      );
    }
  }

  return details;
};

/**
 * Batch check component access
 * @param {Array} componentIds - Array of component IDs
 * @param {Object} registry - Component registry
 * @param {number} userRole - User's role value
 * @returns {Object} - Map of component ID to access status
 */
export const batchCheckComponentAccess = (componentIds, registry, userRole) => {
  return componentIds.reduce((result, componentId) => {
    result[componentId] = canAccessComponent(componentId, registry, userRole);
    return result;
  }, {});
};

/**
 * Get denied components with reasons
 * @param {Array} components - Array of components
 * @param {number} userRole - User's role value
 * @returns {Array} - Denied components with reasons
 */
export const getDeniedComponents = (components, userRole) => {
  return components
    .filter(component => !hasComponentAccess(component, userRole))
    .map(component => ({
      component,
      details: getComponentAccessDetails(component, userRole)
    }));
};

/**
 * Create a component filter function
 * @param {number} userRole - User's role value
 * @returns {Function} - Filter function
 */
export const createComponentFilter = (userRole) => {
  return (component) => hasComponentAccess(component, userRole);
};

/**
 * Create a component access checker function
 * @param {Object} registry - Component registry
 * @param {number} userRole - User's role value
 * @returns {Function} - Access checker function
 */
export const createAccessChecker = (registry, userRole) => {
  return (componentId) => canAccessComponent(componentId, registry, userRole);
};
