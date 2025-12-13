import React from 'react';
import { Box, Paper, Typography, Button } from '@mui/material';
import { SportsSoccer as TacticsIcon } from '@mui/icons-material';

const TacticsBoard = () => {
  return (
    <Paper sx={{ p: 4, textAlign: 'center', minHeight: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <TacticsIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
      <Typography variant="h5" gutterBottom>
        Tactics Board
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mb: 3 }}>
        Plan your match strategy, set formations, and manage your starting XI. This feature is coming soon!
      </Typography>
      <Button variant="outlined" disabled>
        Open Tactics Board
      </Button>
    </Paper>
  );
};

export default TacticsBoard;