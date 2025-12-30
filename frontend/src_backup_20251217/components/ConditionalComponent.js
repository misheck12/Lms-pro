import { hasComponentAccess } from '../utils/componentFilters';
import usePermissions from '../hooks/usePermissions';

/**
 * ConditionalComponent
 * Renders children only if user has access to the component
 * 
 * Usage:
 * <ConditionalComponent component={componentConfig}>
 *   <YourComponent />
 * </ConditionalComponent>
 */
const ConditionalComponent = ({ 
  component, 
  children, 
  fallback = null,
  onAccessDenied = null 
}) => {
  const { user } = usePermissions();
  
  if (!component) {
    console.warn('ConditionalComponent: No component config provided');
    return fallback;
  }

  const hasAccess = hasComponentAccess(component, user?.role);

  if (!hasAccess) {
    if (onAccessDenied && typeof onAccessDenied === 'function') {
      onAccessDenied(component);
    }
    return fallback;
  }

  return <>{children}</>;
};

export default ConditionalComponent;
