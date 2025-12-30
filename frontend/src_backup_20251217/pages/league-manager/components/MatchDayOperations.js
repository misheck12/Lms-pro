import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Chip,
  TextField
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import axios from 'axios';

const MatchDayOperations = ({ leagueId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [matchDay, setMatchDay] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchMatchDay();
  }, [leagueId, selectedDate]);

  const fetchMatchDay = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `/api/league-manager/${leagueId}/matchday?date=${selectedDate}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMatchDay(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch match day operations');
    } finally {
      setLoading(false);
    }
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
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={600}>
              Match Day Operations
            </Typography>
            <TextField
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              size="small"
            />
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {matchDay && (
            <>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={4}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="body2" color="text.secondary">
                        Total Fixtures
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {matchDay.summary.total}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Card variant="outlined" sx={{ bgcolor: 'success.light' }}>
                    <CardContent>
                      <Typography variant="body2">
                        Ready
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {matchDay.summary.ready}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Card variant="outlined" sx={{ bgcolor: 'warning.light' }}>
                    <CardContent>
                      <Typography variant="body2">
                        Needs Attention
                      </Typography>
                      <Typography variant="h4" fontWeight={700}>
                        {matchDay.summary.needsAttention}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              <Typography variant="h6" fontWeight={600} gutterBottom>
                Fixtures
              </Typography>
              <List>
                {matchDay.fixtures.map((fixture) => (
                  <Card key={fixture._id} sx={{ mb: 2 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="body1" fontWeight={600}>
                          {fixture.homeTeam?.name} vs {fixture.awayTeam?.name}
                        </Typography>
                        <Chip
                          label={`${fixture.readiness.percentage.toFixed(0)}% Ready`}
                          color={fixture.readiness.ready ? 'success' : 'warning'}
                          size="small"
                        />
                      </Box>

                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {new Date(fixture.scheduledDate).toLocaleTimeString()} • {fixture.venue || 'No venue'}
                      </Typography>

                      <Box sx={{ mt: 2 }}>
                        <LinearProgress
                          variant="determinate"
                          value={fixture.readiness.percentage}
                          sx={{ height: 8, borderRadius: 1, mb: 2 }}
                        />

                        <Grid container spacing={1}>
                          <Grid item xs={6} sm={3}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              {fixture.readiness.checks.hasReferee ? (
                                <CheckIcon color="success" fontSize="small" />
                              ) : (
                                <CancelIcon color="error" fontSize="small" />
                              )}
                              <Typography variant="caption">Referee</Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              {fixture.readiness.checks.hasVenue ? (
                                <CheckIcon color="success" fontSize="small" />
                              ) : (
                                <CancelIcon color="error" fontSize="small" />
                              )}
                              <Typography variant="caption">Venue</Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              {fixture.readiness.checks.teamsConfirmed ? (
                                <CheckIcon color="success" fontSize="small" />
                              ) : (
                                <CancelIcon color="error" fontSize="small" />
                              )}
                              <Typography variant="caption">Teams</Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={6} sm={3}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              {fixture.readiness.checks.lineupSubmitted ? (
                                <CheckIcon color="success" fontSize="small" />
                              ) : (
                                <CancelIcon color="error" fontSize="small" />
                              )}
                              <Typography variant="caption">Lineup</Typography>
                            </Box>
                          </Grid>
                        </Grid>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </List>
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default MatchDayOperations;
