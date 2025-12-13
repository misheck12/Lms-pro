import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  Chip,
  Button,
  TextField
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3';
import axios from 'axios';
import { format, startOfMonth, endOfMonth, addMonths, subMonths } from 'date-fns';

const AssignedCalendar = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fixtures, setFixtures] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    fetchCalendar();
  }, [currentMonth]);

  const fetchCalendar = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const startDate = startOfMonth(currentMonth);
      const endDate = endOfMonth(currentMonth);
      
      const response = await axios.get('/api/referee-dashboard/calendar', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        }
      });
      setFixtures(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch calendar');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'primary',
      completed: 'success',
      postponed: 'warning',
      cancelled: 'error'
    };
    return colors[status] || 'default';
  };

  const handlePreviousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={600}>
              Assigned Fixtures Calendar
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Button onClick={handlePreviousMonth}>Previous</Button>
              <Typography variant="h6">
                {format(currentMonth, 'MMMM yyyy')}
              </Typography>
              <Button onClick={handleNextMonth}>Next</Button>
            </Box>
          </Box>

          {fixtures.length === 0 ? (
            <Alert severity="info">No fixtures assigned for this month</Alert>
          ) : (
            <Grid container spacing={2}>
              {fixtures.map((fixture) => (
                <Grid item xs={12} key={fixture._id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h6" gutterBottom>
                            {fixture.homeTeam?.name} vs {fixture.awayTeam?.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {format(new Date(fixture.scheduledDate), 'PPpp')}
                          </Typography>
                          {fixture.venue?.name && (
                            <Typography variant="body2" color="text.secondary">
                              Venue: {fixture.venue.name}
                            </Typography>
                          )}
                          {fixture.league && (
                            <Typography variant="body2" color="text.secondary">
                              League: {fixture.league.name}
                            </Typography>
                          )}
                          {fixture.result && fixture.status === 'completed' && (
                            <Typography variant="body1" fontWeight={600} sx={{ mt: 1 }}>
                              Final Score: {fixture.result.homeScore} - {fixture.result.awayScore}
                            </Typography>
                          )}
                        </Box>
                        <Chip 
                          label={fixture.status.toUpperCase()} 
                          color={getStatusColor(fixture.status)}
                          size="small"
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default AssignedCalendar;
