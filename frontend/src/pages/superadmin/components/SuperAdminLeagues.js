import React from 'react';
import { Box, Typography } from '@mui/material';
import LeagueList from '../../leagues/LeagueList';

/**
 * Wrapper for LeagueList to prevent navigation outside SuperAdmin context
 */
const SuperAdminLeagues = ({ onLeagueSelect }) => {
  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 3 }}>
        League Management
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Manage all leagues in the system. Create, edit, or delete leagues as needed.
      </Typography>
      <LeagueList 
        onLeagueSelect={onLeagueSelect}
        embedded={true} // Pass prop to indicate it's embedded
      />
    </Box>
  );
};

export default SuperAdminLeagues;
