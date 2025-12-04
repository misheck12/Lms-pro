import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Typography, Box, Button } from '@mui/material';
import { getTeams } from '../redux/slices/teamsSlice';

const Teams = () => {
  const dispatch = useDispatch();
  const { teams, isLoading } = useSelector((state) => state.teams);

  useEffect(() => {
    dispatch(getTeams());
  }, [dispatch]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Teams</Typography>
        <Button variant="contained">Add Team</Button>
      </Box>
      {isLoading ? (
        <Typography>Loading...</Typography>
      ) : (
        <Typography>No teams yet. Create your first team!</Typography>
      )}
    </Box>
  );
};

export default Teams;
