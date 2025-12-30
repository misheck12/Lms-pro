import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { hasPermission, hasRole } from '../utils/permissions';

/**
 * Protected route component with permission checking
 */
const ProtectedRoute = ({ 
  children, 
  permission = null, 
  minRole = null,
  fallback = '/unauthorized' 
}) => {
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check permission if specified
  if (permission && !hasPermission(user.role, permission)) {
    return <Navigate to={fallback} replace />;
  }

  // Check minimum role if specified
  if (minRole !== null && !hasRole(user.role, minRole)) {
    return <Navigate to={fallback} replace />;
  }

  return children;
};

export default ProtectedRoute;
