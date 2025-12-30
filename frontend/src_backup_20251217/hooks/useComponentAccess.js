import { useMemo, useCallback } from 'react';
import usePermissions from './usePermissions';
import { COMPONENT_REGISTRY } from '../utils/componentRegistry';
import {
  hasComponentAccess,
  filterComponentsByAccess,
  getAccessibleMenuItems,
  getAccessibleActions,
  getAccessibleWidgets,
  getAccessiblePages,
  getAccessibleFeatures,
  getAccessibleSections,
  canAccessComponent,
  getComponentAccessDetails,
  batchCheckComponentAccess,
  createComponentFilter,
  createAccessChecker
} from '../utils/componentFilters';

/**
 * useComponentAccess Hook
 * Provides component access checking functionality
 * 
 * Usage:
 * const { 
 *   canAccess, 
 *   getAccessibleComponents,
 *   menuItems,
 *   actions,
 *   widgets 
 * } = useComponentAccess();
 */
const useComponentAccess = () => {
  const { user } = usePermissions();
  const userRole = user?.role;

  /**
   * Check if user can access a component
   */
  const canAccess = useCallback((componentIdOrConfig) => {
    if (!userRole) return false;

    if (typeof componentIdOrConfig === 'string') {
      return canAccessComponent(componentIdOrConfig, COMPONENT_REGISTRY, userRole);
    }

    return hasComponentAccess(componentIdOrConfig, userRole);
  }, [userRole]);

  /**
   * Get access details for a component
   */
  const getAccessDetails = useCallback((componentIdOrConfig) => {
    if (!userRole) return { hasAccess: false, reasons: ['User not authenticated'] };

    const component = typeof componentIdOrConfig === 'string'
      ? COMPONENT_REGISTRY[componentIdOrConfig]
      : componentIdOrConfig;

    if (!component) {
      return { hasAccess: false, reasons: ['Component not found'] };
    }

    return getComponentAccessDetails(component, userRole);
  }, [userRole]);

  /**
   * Filter components by access
   */
  const getAccessibleComponents = useCallback((components) => {
    if (!userRole) return [];
    return filterComponentsByAccess(components, userRole);
  }, [userRole]);

  /**
   * Batch check component access
   */
  const batchCheckAccess = useCallback((componentIds) => {
    if (!userRole) return {};
    return batchCheckComponentAccess(componentIds, COMPONENT_REGISTRY, userRole);
  }, [userRole]);

  /**
   * Get accessible menu items
   */
  const menuItems = useMemo(() => {
    if (!userRole) return [];
    
    const allMenuItems = Object.values(COMPONENT_REGISTRY)
      .filter(c => c.type === 'menu_item' && c.enabled);
    
    return getAccessibleMenuItems(allMenuItems, userRole);
  }, [userRole]);

  /**
   * Get accessible actions
   */
  const actions = useMemo(() => {
    if (!userRole) return [];
    
    const allActions = Object.values(COMPONENT_REGISTRY)
      .filter(c => c.type === 'action' && c.enabled);
    
    return getAccessibleActions(allActions, userRole);
  }, [userRole]);

  /**
   * Get accessible widgets
   */
  const widgets = useMemo(() => {
    if (!userRole) return [];
    
    const allWidgets = Object.values(COMPONENT_REGISTRY)
      .filter(c => c.type === 'widget' && c.enabled);
    
    return getAccessibleWidgets(allWidgets, userRole);
  }, [userRole]);

  /**
   * Get accessible pages
   */
  const pages = useMemo(() => {
    if (!userRole) return [];
    
    const allPages = Object.values(COMPONENT_REGISTRY)
      .filter(c => c.type === 'page' && c.enabled);
    
    return getAccessiblePages(allPages, userRole);
  }, [userRole]);

  /**
   * Get accessible features
   */
  const features = useMemo(() => {
    if (!userRole) return [];
    
    const allFeatures = Object.values(COMPONENT_REGISTRY)
      .filter(c => c.type === 'feature' && c.enabled);
    
    return getAccessibleFeatures(allFeatures, userRole);
  }, [userRole]);

  /**
   * Get accessible sections
   */
  const sections = useMemo(() => {
    if (!userRole) return [];
    
    const allSections = Object.values(COMPONENT_REGISTRY)
      .filter(c => c.type === 'section' && c.enabled);
    
    return getAccessibleSections(allSections, userRole);
  }, [userRole]);

  /**
   * Get actions by category
   */
  const getActionsByCategory = useCallback((category) => {
    if (!userRole) return [];
    return getAccessibleActions(
      Object.values(COMPONENT_REGISTRY).filter(c => c.type === 'action' && c.enabled),
      userRole,
      category
    );
  }, [userRole]);

  /**
   * Get widgets by category
   */
  const getWidgetsByCategory = useCallback((category) => {
    if (!userRole) return [];
    return getAccessibleWidgets(
      Object.values(COMPONENT_REGISTRY).filter(c => c.type === 'widget' && c.enabled),
      userRole,
      category
    );
  }, [userRole]);

  /**
   * Create a component filter function
   */
  const componentFilter = useMemo(() => {
    if (!userRole) return () => false;
    return createComponentFilter(userRole);
  }, [userRole]);

  /**
   * Create an access checker function
   */
  const accessChecker = useMemo(() => {
    if (!userRole) return () => false;
    return createAccessChecker(COMPONENT_REGISTRY, userRole);
  }, [userRole]);

  /**
   * Check if user has access to a feature
   */
  const hasFeature = useCallback((featureId) => {
    return canAccess(featureId);
  }, [canAccess]);

  /**
   * Check if user can see a section
   */
  const canSeeSection = useCallback((sectionId) => {
    return canAccess(sectionId);
  }, [canAccess]);

  /**
   * Check if user can perform an action
   */
  const canPerformAction = useCallback((actionId) => {
    return canAccess(actionId);
  }, [canAccess]);

  /**
   * Get component from registry
   */
  const getComponent = useCallback((componentId) => {
    return COMPONENT_REGISTRY[componentId];
  }, []);

  /**
   * Get all components from registry
   */
  const getAllComponents = useCallback(() => {
    return Object.values(COMPONENT_REGISTRY);
  }, []);

  return {
    // Core functions
    canAccess,
    getAccessDetails,
    getAccessibleComponents,
    batchCheckAccess,
    
    // Accessible components by type
    menuItems,
    actions,
    widgets,
    pages,
    features,
    sections,
    
    // Category-specific getters
    getActionsByCategory,
    getWidgetsByCategory,
    
    // Utility functions
    componentFilter,
    accessChecker,
    hasFeature,
    canSeeSection,
    canPerformAction,
    
    // Registry access
    getComponent,
    getAllComponents,
    
    // User info
    userRole,
    isAuthenticated: !!user
  };
};

export default useComponentAccess;
