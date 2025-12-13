import React from 'react';
import { Box, Typography } from '@mui/material';
import AnnouncementBoard from '../../communication/AnnouncementBoard';

/**
 * Wrapper for AnnouncementBoard to prevent navigation outside SuperAdmin context
 */
const SuperAdminAnnouncements = () => {
  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 3 }}>
        System Announcements
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Create and manage system-wide announcements for all users.
      </Typography>
      <AnnouncementBoard embedded={true} />
    </Box>
  );
};

export default SuperAdminAnnouncements;
