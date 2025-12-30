import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Typography, Box, Button } from '@mui/material';
import { getEvents } from '../redux/slices/eventsSlice';

const Events = () => {
  const dispatch = useDispatch();
  const { events, isLoading } = useSelector((state) => state.events);

  useEffect(() => {
    dispatch(getEvents());
  }, [dispatch]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Events</Typography>
        <Button variant="contained">Add Event</Button>
      </Box>
      {isLoading ? (
        <Typography>Loading...</Typography>
      ) : (
        <Typography>No events yet. Create your first event!</Typography>
      )}
    </Box>
  );
};

export default Events;
