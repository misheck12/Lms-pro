import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  Groups as TeamsIcon,
  CalendarMonth as FixturesIcon,
  SportsScore as RefereeIcon,
  EmojiEvents as TrophyIcon,
  TrendingUp as TrendingIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';
import axios from 'axios';

const LeagueOverview = ({ leagueId }) => {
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
      const response = await axios.get(`/api/league-admin/${leagueId}/overview`, {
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

  const { league, currentSeason, stats, recentSeasons, recentActivity } = overview;

  return (
    <Box>
      {/* League Info */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={600} gutterBottom>
            {league.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            {league.description || 'No description available'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip label={`Country: ${league.country}`} size="small" />
            {league.region && <Chip label={`Region: ${league.region}`} size="small" />}
            <Chip 
              label={league.isActive ? 'Active' : 'Inactive'} 
              size="small" 
              color={league.isActive ? 'success' : 'default'}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Current Season */}
      {currentSeason && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Current Season
            </Typography>
            <Typography variant="h5" color="primary" gutterBottom>
              {currentSeason.name}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              <Chip 
                label={currentSeason.status.toUpperCase()} 
                size="small" 
                color="primary"
              />
              <Chip 
                label={`${new Date(currentSeason.startDate).toLocaleDateString()} - ${new Date(currentSeason.endDate).toLocaleDateString()}`}
                size="small"
                variant="outlined"
              />
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TeamsIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Teams
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {stats.teams.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.teams.active} active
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
                  Fixtures
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {stats.fixtures.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.fixtures.completionRate}% completed
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <RefereeIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Referees
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {stats.referees.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.referees.active} active
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TrophyIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight={600}>
                  Divisions
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={700}>
                {stats.divisions.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.seasons.total} seasons
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Seasons */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Recent Seasons
              </Typography>
              <List>
                {recentSeasons.map((season, index) => (
                  <Box key={season._id}>
                    <ListItem>
                      <ListItemIcon>
                        {season.status === 'active' ? (
                          <CheckIcon color="success" />
                        ) : (
                          <TrophyIcon color="action" />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={season.name}
                        secondary={
                          <Box>
                            <Chip 
                              label={season.status} 
                              size="small" 
                              sx={{ mr: 1, mt: 0.5 }}
                              color={season.status === 'active' ? 'success' : 'default'}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {new Date(season.startDate).toLocaleDateString()} - {new Date(season.endDate).toLocaleDateString()}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < recentSeasons.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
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
                {recentActivity.map((activity, index) => (
                  <Box key={activity._id}>
                    <ListItem>
                      <ListItemText
                        primary={activity.description}
                        secondary={
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              {activity.user?.name || 'System'} • {new Date(activity.timestamp).toLocaleString()}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < recentActivity.length - 1 && <Divider />}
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

export default LeagueOverview;
