import React from 'react';
import { useSelector } from 'react-redux';
import { hasPermission, hasRole } from '../utils/permissions';

/**
 * Component-level permission gate
 * Conditionally renders children based on user permissions
 */
const PermissionGate = ({ 
  children, 
  permission = null, 
  minRole = null,
  fallback = null 
}) => {
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return fallback;
  }

  // Check permission if specified
  if (permission && !hasPermission(user.role, permission)) {
    return fallback;
  }

  // Check minimum role if specified
  if (minRole !== null && !hasRole(user.role, minRole)) {
    return fallback;
  }

  return children;
};

export default PermissionGate;
