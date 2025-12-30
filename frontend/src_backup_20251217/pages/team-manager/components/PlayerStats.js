import React from 'react';
import { Box, Paper, Typography, Button } from '@mui/material';
import { BarChart as StatsIcon } from '@mui/icons-material';

const PlayerStats = () => {
  return (
    <Paper sx={{ p: 4, textAlign: 'center', minHeight: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <StatsIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
      <Typography variant="h5" gutterBottom>
        Player Performance Stats
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mb: 3 }}>
        Track goals, assists, clean sheets, and discipline records for your squad. Detailed analytics coming soon!
      </Typography>
      <Button variant="outlined" disabled>
        View Statistics
      </Button>
    </Paper>
  );
};

export default PlayerStats;