import { hasComponentAccess } from '../utils/componentFilters';
import usePermissions from '../hooks/usePermissions';
import { Box, Typography, Button } from '@mui/material';
import { Lock as LockIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

/**
 * Default Access Denied Component
 */
const DefaultAccessDenied = ({ component, onGoBack }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 400,
      p: 4,
      textAlign: 'center'
    }}
  >
    <LockIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
    <Typography variant="h5" gutterBottom>
      Access Denied
    </Typography>
    <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
      You don't have permission to access this {component?.type || 'component'}.
    </Typography>
    {component?.minRole && (
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Required role: {component.minRole}
      </Typography>
    )}
    <Button variant="contained" onClick={onGoBack}>
      Go Back
    </Button>
  </Box>
);

/**
 * withComponentAccess HOC
 * Wraps a component with access control based on component registry configuration
 * 
 * Usage:
 * const ProtectedComponent = withComponentAccess(MyComponent, componentConfig);
 * 
 * Or with options:
 * const ProtectedComponent = withComponentAccess(MyComponent, componentConfig, {
 *   fallback: <CustomAccessDenied />,
 *   redirect: '/unauthorized',
 *   onAccessDenied: (component) => console.log('Access denied to', component.id)
 * });
 */
const withComponentAccess = (WrappedComponent, component, options = {}) => {
  const {
    fallback = null,
    redirect = null,
    onAccessDenied = null,
    showAccessDenied = true
  } = options;

  const WithComponentAccess = (props) => {
    const { user } = usePermissions();
    const navigate = useNavigate();

    // Check access
    const hasAccess = hasComponentAccess(component, user?.role);

    // Handle access denied
    if (!hasAccess) {
      // Call callback if provided
      if (onAccessDenied && typeof onAccessDenied === 'function') {
        onAccessDenied(component);
      }

      // Redirect if specified
      if (redirect) {
        navigate(redirect);
        return null;
      }

      // Show custom fallback
      if (fallback) {
        return fallback;
      }

      // Show default access denied
      if (showAccessDenied) {
        return (
          <DefaultAccessDenied
            component={component}
            onGoBack={() => navigate(-1)}
          />
        );
      }

      // Return null
      return null;
    }

    // Render wrapped component
    return <WrappedComponent {...props} />;
  };

  // Set display name for debugging
  WithComponentAccess.displayName = `withComponentAccess(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return WithComponentAccess;
};

export default withComponentAccess;

/**
 * withMultipleComponentAccess HOC
 * Wraps a component with access control for multiple components
 * User must have access to ALL specified components
 * 
 * Usage:
 * const ProtectedComponent = withMultipleComponentAccess(
 *   MyComponent, 
 *   [component1, component2],
 *   { requireAll: true }
 * );
 */
export const withMultipleComponentAccess = (
  WrappedComponent,
  components,
  options = {}
) => {
  const {
    requireAll = true,
    fallback = null,
    redirect = null,
    onAccessDenied = null,
    showAccessDenied = true
  } = options;

  const WithMultipleComponentAccess = (props) => {
    const { user } = usePermissions();
    const navigate = useNavigate();

    // Check access for all components
    const accessResults = components.map(component => ({
      component,
      hasAccess: hasComponentAccess(component, user?.role)
    }));

    // Determine overall access
    const hasAccess = requireAll
      ? accessResults.every(r => r.hasAccess)
      : accessResults.some(r => r.hasAccess);

    // Handle access denied
    if (!hasAccess) {
      const deniedComponents = accessResults
        .filter(r => !r.hasAccess)
        .map(r => r.component);

      // Call callback if provided
      if (onAccessDenied && typeof onAccessDenied === 'function') {
        onAccessDenied(deniedComponents);
      }

      // Redirect if specified
      if (redirect) {
        navigate(redirect);
        return null;
      }

      // Show custom fallback
      if (fallback) {
        return fallback;
      }

      // Show default access denied
      if (showAccessDenied) {
        return (
          <DefaultAccessDenied
            component={deniedComponents[0]}
            onGoBack={() => navigate(-1)}
          />
        );
      }

      // Return null
      return null;
    }

    // Render wrapped component
    return <WrappedComponent {...props} />;
  };

  // Set display name for debugging
  WithMultipleComponentAccess.displayName = `withMultipleComponentAccess(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return WithMultipleComponentAccess;
};

/**
 * withFeatureAccess HOC
 * Wraps a component with feature-based access control
 * 
 * Usage:
 * const ProtectedComponent = withFeatureAccess(MyComponent, 'fixtureGeneration');
 */
export const withFeatureAccess = (WrappedComponent, featureId, options = {}) => {
  const { COMPONENT_REGISTRY } = require('../utils/componentRegistry');
  const feature = COMPONENT_REGISTRY[featureId];

  if (!feature || feature.type !== 'feature') {
    console.warn(`withFeatureAccess: Feature "${featureId}" not found in registry`);
    return WrappedComponent;
  }

  return withComponentAccess(WrappedComponent, feature, options);
};

/**
 * withSectionAccess HOC
 * Wraps a component with section-based access control
 * 
 * Usage:
 * const ProtectedSection = withSectionAccess(MySection, 'teamRosterSection');
 */
export const withSectionAccess = (WrappedComponent, sectionId, options = {}) => {
  const { COMPONENT_REGISTRY } = require('../utils/componentRegistry');
  const section = COMPONENT_REGISTRY[sectionId];

  if (!section || section.type !== 'section') {
    console.warn(`withSectionAccess: Section "${sectionId}" not found in registry`);
    return WrappedComponent;
  }

  return withComponentAccess(WrappedComponent, section, options);
};
