import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CircularProgress, Box } from '@mui/material';
import { getRoleDashboard } from '../utils/roleRedirect';
import { ROLES } from '../utils/permissions';

/**
 * Dashboard Router Component
 * Redirects users to their appropriate role-based dashboard
 */
const DashboardRouter = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user?.role) {
      const targetDashboard = getRoleDashboard(user.role);
      
      // Only redirect if not already on a dashboard route
      if (location.pathname === '/dashboard' || location.pathname === '/') {
        navigate(targetDashboard, { replace: true });
      }
    }
  }, [user, navigate, location]);

  return (
    <Box 
      sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh' 
      }}
    >
      <CircularProgress />
    </Box>
  );
};

export default DashboardRouter;
