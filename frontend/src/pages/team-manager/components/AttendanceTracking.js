import React from 'react';
import { Box, Paper, Typography, Button } from '@mui/material';
import { FactCheck as AttendanceIcon } from '@mui/icons-material';

const AttendanceTracking = () => {
  return (
    <Paper sx={{ p: 4, textAlign: 'center', minHeight: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <AttendanceIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
      <Typography variant="h5" gutterBottom>
        Attendance Tracking
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mb: 3 }}>
        Monitor player attendance for training sessions and match days. Keep your squad disciplined and ready.
      </Typography>
      <Button variant="outlined" disabled>
        Start Tracking
      </Button>
    </Paper>
  );
};

export default AttendanceTracking;