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
  Button
} from '@mui/material';
import {
  Assignment as AssignmentIcon,
  CheckCircle as CompletedIcon,
  Schedule as UpcomingIcon,
  TrendingUp as RateIcon,
  Notifications as NotificationIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const RefereeOverview = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    fetchOverview();
  }, []);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/referee-dashboard/overview', {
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

  const { profile, upcomingFixtures, recentCompleted, availableCount, statistics, notifications } = overview;

  return (
    <Box>
      {/* Profile Info */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Referee Profile
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {profile.licenseInfo?.licenseNumber && (
              <Chip label={`License: ${profile.licenseInfo.licenseNumber}`} size="small" />
            )}
            {profile.licenseInfo?.level && (
              <Chip label={`Level: ${profile.licenseInfo.level}`} size="small" color="primary" />
            )}
            <Chip 
              label={`Rating: ${profile.performanceStats?.averageRating?.toFixed(1) || 'N/A'}/5`} 
              size="small" 
              color="success"
            />
          </Box>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AssignmentIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Total
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {statistics.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Assignments
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <CompletedIcon color="success" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Completed
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {statistics.completed}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Matches officiated
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <UpcomingIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Upcoming
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {statistics.upcoming}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Scheduled matches
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <RateIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Available
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {availableCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Fixtures to claim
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
                Upcoming Assignments
              </Typography>
              {upcomingFixtures.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No upcoming assignments
                </Typography>
              ) : (
                <List>
                  {upcomingFixtures.map((fixture, index) => (
                    <Box key={fixture._id}>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary={`${fixture.homeTeam?.name} vs ${fixture.awayTeam?.name}`}
                          secondary={
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(fixture.scheduledDate).toLocaleString()}
                              </Typography>
                              {fixture.league && (
                                <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                  • {fixture.league.name}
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
              {availableCount > 0 && (
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate('/referees/available-fixtures')}
                  sx={{ mt: 2 }}
                >
                  View {availableCount} Available Fixtures
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Completed */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Recent Completed Matches
              </Typography>
              {recentCompleted.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No completed matches
                </Typography>
              ) : (
                <List>
                  {recentCompleted.map((fixture, index) => (
                    <Box key={fixture._id}>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="body2">
                                {fixture.homeTeam?.name} {fixture.result?.homeScore} - {fixture.result?.awayScore} {fixture.awayTeam?.name}
                              </Typography>
                              <Chip label="Completed" size="small" color="success" />
                            </Box>
                          }
                          secondary={new Date(fixture.scheduledDate).toLocaleDateString()}
                        />
                      </ListItem>
                      {index < recentCompleted.length - 1 && <Divider />}
                    </Box>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RefereeOverview;
