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
  Divider
} from '@mui/material';
import {
  Groups as PlayersIcon,
  CalendarMonth as FixturesIcon,
  TrendingUp as WinRateIcon,
  Notifications as NotificationsIcon
} from '@mui/icons-material';
import axios from 'axios';

const TeamOverview = ({ teamId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    fetchOverview();
  }, [teamId]);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/team-manager/${teamId}/dashboard`, {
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

  const { team, upcomingFixtures, recentResults, statistics, rosterStats, notifications } = overview;

  return (
    <Box>
      {/* Team Info */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={600} gutterBottom>
            {team.name}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip label={`League: ${team.league?.name}`} size="small" />
            {team.division && <Chip label={`Division: ${team.division.name}`} size="small" />}
            <Chip 
              label={team.isActive ? 'Active' : 'Inactive'} 
              size="small" 
              color={team.isActive ? 'success' : 'default'}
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
                <PlayersIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Squad
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {rosterStats.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {rosterStats.active} active, {rosterStats.injured} injured
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <FixturesIcon color="success" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Matches
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {statistics.played}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {statistics.wins} wins
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <WinRateIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Win Rate
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {statistics.winRate}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This season
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <NotificationsIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Notifications
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {notifications.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Unread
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
                Upcoming Fixtures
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
                          primary={`${fixture.homeTeam?.name} vs ${fixture.awayTeam?.name}`}
                          secondary={
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(fixture.scheduledDate).toLocaleString()}
                              </Typography>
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

        {/* Recent Results */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Recent Results
              </Typography>
              {recentResults.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No recent results
                </Typography>
              ) : (
                <List>
                  {recentResults.map((fixture, index) => {
                    const isHome = fixture.homeTeam?._id === teamId;
                    const teamScore = isHome ? fixture.result?.homeScore : fixture.result?.awayScore;
                    const opponentScore = isHome ? fixture.result?.awayScore : fixture.result?.homeScore;
                    const result = teamScore > opponentScore ? 'W' : teamScore < opponentScore ? 'L' : 'D';
                    const resultColor = result === 'W' ? 'success' : result === 'L' ? 'error' : 'default';

                    return (
                      <Box key={fixture._id}>
                        <ListItem sx={{ px: 0 }}>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Chip label={result} size="small" color={resultColor} />
                                <Typography variant="body2">
                                  {fixture.homeTeam?.name} {fixture.result?.homeScore} - {fixture.result?.awayScore} {fixture.awayTeam?.name}
                                </Typography>
                              </Box>
                            }
                            secondary={new Date(fixture.scheduledDate).toLocaleDateString()}
                          />
                        </ListItem>
                        {index < recentResults.length - 1 && <Divider />}
                      </Box>
                    );
                  })}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TeamOverview;
