import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { hasPermission, hasRole, getRolePermissions, getRoleName } from '../utils/permissions';
import { getRoleDashboard, getRoleDashboardName } from '../utils/roleRedirect';

/**
 * Custom hook for permission checking
 */
const usePermissions = () => {
  const { user } = useSelector((state) => state.auth);

  const checkPermission = useCallback((permission) => {
    if (!user) return false;
    return hasPermission(user.role, permission);
  }, [user]);

  const checkRole = useCallback((minRole) => {
    if (!user) return false;
    return hasRole(user.role, minRole);
  }, [user]);

  const getUserPermissions = () => {
    if (!user) return [];
    return getRolePermissions(user.role);
  };

  const getUserRoleName = () => {
    if (!user) return 'Guest';
    return getRoleName(user.role);
  };

  const getDashboardRoute = () => {
    if (!user) return '/login';
    return getRoleDashboard(user.role);
  };

  const getDashboardName = () => {
    if (!user) return 'Home';
    return getRoleDashboardName(user.role);
  };

  return {
    user,
    hasPermission: checkPermission,
    hasRole: checkRole,
    permissions: getUserPermissions(),
    roleName: getUserRoleName(),
    dashboardRoute: getDashboardRoute(),
    dashboardName: getDashboardName(),
    isAuthenticated: !!user
  };
};

export default usePermissions;
