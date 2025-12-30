import React from 'react';
import { Box, Typography } from '@mui/material';
import ReportsPage from '../../reports/ReportsPage';

/**
 * Wrapper for ReportsPage to prevent navigation outside SuperAdmin context
 */
const SuperAdminReports = () => {
  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 3 }}>
        System Reports
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Generate and view comprehensive system reports and analytics.
      </Typography>
      <ReportsPage embedded={true} />
    </Box>
  );
};

export default SuperAdminReports;
