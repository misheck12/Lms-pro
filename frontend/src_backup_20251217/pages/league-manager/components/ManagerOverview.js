import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider,
  Badge
} from '@mui/material';
import {
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Schedule as ScheduleIcon,
  SportsScore as RefereeIcon,
  VerifiedUser as VerifiedIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ManagerOverview = ({ leagueId }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    fetchOverview();
  }, [leagueId]);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/league-manager/${leagueId}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOverview(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch overview');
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

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!overview) return null;

  const { league, currentSeason, upcomingFixtures, pendingActions, recentActivity } = overview;

  return (
    <Box>
      {/* League Info */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={600} gutterBottom>
            {league.name}
          </Typography>
          {currentSeason && (
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <Chip label={`Current Season: ${currentSeason.name}`} color="primary" />
              <Chip label={currentSeason.status.toUpperCase()} size="small" />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Pending Actions */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ bgcolor: pendingActions.reschedules > 0 ? 'warning.light' : 'background.paper' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ScheduleIcon sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Postponed Fixtures
                </Typography>
              </Box>
              <Typography variant="h3" fontWeight={700}>
                {pendingActions.reschedules}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Need rescheduling
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card sx={{ bgcolor: pendingActions.needsReferee > 0 ? 'error.light' : 'background.paper' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <RefereeIcon sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Missing Referees
                </Typography>
              </Box>
              <Typography variant="h3" fontWeight={700}>
                {pendingActions.needsReferee}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Fixtures without referee
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card sx={{ bgcolor: pendingActions.unverifiedResults > 0 ? 'info.light' : 'background.paper' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <VerifiedIcon sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Unverified Results
                </Typography>
              </Box>
              <Typography variant="h3" fontWeight={700}>
                {pendingActions.unverifiedResults}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Awaiting verification
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Upcoming Fixtures */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Upcoming Fixtures (Next 7 Days)
              </Typography>
              {upcomingFixtures.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No upcoming fixtures
                </Typography>
              ) : (
                <List>
                  {upcomingFixtures.map((fixture, index) => (
                    <Box key={fixture._id}>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="body2" fontWeight={600}>
                                {fixture.homeTeam?.name} vs {fixture.awayTeam?.name}
                              </Typography>
                              {!fixture.referee && (
                                <Badge badgeContent="!" color="error">
                                  <RefereeIcon fontSize="small" color="action" />
                                </Badge>
                              )}
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(fixture.scheduledDate).toLocaleString()}
                              </Typography>
                              {fixture.division && (
                                <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                  • {fixture.division.name}
                                </Typography>
                              )}
                              {fixture.referee && (
                                <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                  • Ref: {fixture.referee.name}
                                </Typography>
                              )}
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < upcomingFixtures.length - 1 && <Divider />}
                    </Box>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Recent Activity
              </Typography>
              <List>
                {recentActivity.slice(0, 10).map((activity, index) => (
                  <Box key={activity._id}>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary={activity.description}
                        secondary={
                          <Typography variant="caption" color="text.secondary">
                            {activity.user?.name || 'System'} • {new Date(activity.timestamp).toLocaleString()}
                          </Typography>
                        }
                      />
                    </ListItem>
                    {index < Math.min(recentActivity.length, 10) - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ManagerOverview;
