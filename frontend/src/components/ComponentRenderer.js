import { lazy, Suspense } from 'react';
import { CircularProgress, Box } from '@mui/material';
import { hasComponentAccess } from '../utils/componentFilters';
import usePermissions from '../hooks/usePermissions';

/**
 * Component Loader Map
 * Maps component IDs to their actual React components
 */
const COMPONENT_LOADER_MAP = {
  // Widgets
  statsCards: lazy(() => import('./widgets/StatsCards')),
  quickActions: lazy(() => import('./QuickActionsPanel')),
  notificationsWidget: lazy(() => import('./NotificationsCenter')),
  upcomingMatches: lazy(() => import('./widgets/UpcomingMatches')),
  recentActivity: lazy(() => import('./widgets/RecentActivity')),
  leagueStandings: lazy(() => import('./widgets/LeagueStandings')),
  topScorers: lazy(() => import('./widgets/TopScorers')),
  teamPerformance: lazy(() => import('./widgets/TeamPerformance')),
  refereeAssignments: lazy(() => import('./widgets/RefereeAssignments')),
  
  // Add more component mappings as needed
};

/**
 * Default Loading Component
 */
const DefaultLoader = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4 }}>
    <CircularProgress />
  </Box>
);

/**
 * ComponentRenderer
 * Dynamically renders a component based on registry configuration
 * with automatic permission checking and lazy loading
 * 
 * Usage:
 * <ComponentRenderer 
 *   componentId="statsCards" 
 *   props={{ data: myData }}
 * />
 */
const ComponentRenderer = ({ 
  componentId,
  component,
  props = {},
  loader = <DefaultLoader />,
  fallback = null,
  onAccessDenied = null,
  onLoadError = null
}) => {
  const { user } = usePermissions();

  // Get component config
  const componentConfig = component || (componentId && COMPONENT_LOADER_MAP[componentId]);

  if (!componentConfig) {
    console.warn(`ComponentRenderer: No component found for ID "${componentId}"`);
    return fallback;
  }

  // Check access
  const hasAccess = hasComponentAccess(componentConfig, user?.role);

  if (!hasAccess) {
    if (onAccessDenied && typeof onAccessDenied === 'function') {
      onAccessDenied(componentConfig);
    }
    return fallback;
  }

  // Get component loader
  const ComponentLoader = COMPONENT_LOADER_MAP[componentId];

  if (!ComponentLoader) {
    console.warn(`ComponentRenderer: No loader found for component "${componentId}"`);
    return fallback;
  }

  // Render with Suspense
  return (
    <Suspense fallback={loader}>
      <ErrorBoundary 
        fallback={fallback}
        onError={onLoadError}
        componentId={componentId}
      >
        <ComponentLoader {...props} />
      </ErrorBoundary>
    </Suspense>
  );
};

/**
 * Error Boundary for Component Rendering
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error(`Error rendering component "${this.props.componentId}":`, error, errorInfo);
    
    if (this.props.onError && typeof this.props.onError === 'function') {
      this.props.onError(error, errorInfo, this.props.componentId);
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <Box sx={{ p: 2, color: 'error.main' }}>
          Failed to load component
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ComponentRenderer;

/**
 * Batch Component Renderer
 * Renders multiple components at once
 */
export const BatchComponentRenderer = ({ 
  componentIds = [],
  components = [],
  commonProps = {},
  loader = <DefaultLoader />,
  fallback = null,
  containerProps = {}
}) => {
  const itemsToRender = componentIds.length > 0 ? componentIds : components;

  return (
    <Box {...containerProps}>
      {itemsToRender.map((item, index) => {
        const componentId = typeof item === 'string' ? item : item.id;
        const itemProps = typeof item === 'object' ? { ...commonProps, ...item.props } : commonProps;

        return (
          <ComponentRenderer
            key={componentId || index}
            componentId={componentId}
            component={typeof item === 'object' ? item : null}
            props={itemProps}
            loader={loader}
            fallback={fallback}
          />
        );
      })}
    </Box>
  );
};
