import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  Grid,
  Button
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Sports as LeagueIcon,
  Group as TeamsIcon,
  CalendarMonth as FixturesIcon,
  EmojiEvents as StandingsIcon,
  BarChart as StatsIcon
} from '@mui/icons-material';
import ViewerQuickStats from './components/ViewerQuickStats';
import ViewerRecentMatches from './components/ViewerRecentMatches';
import ViewerUpcomingFixtures from './components/ViewerUpcomingFixtures';
import ViewerLeagueStandings from './components/ViewerLeagueStandings';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';

import DashboardLayout from '../../components/DashboardLayout';

const menuItems = [
  { label: 'Overview', icon: DashboardIcon },
  { label: 'Recent Matches', icon: FixturesIcon },
  { label: 'Standings', icon: StandingsIcon },
  { label: 'Statistics', icon: StatsIcon }
];

const ViewerDashboard = () => {
  const navigate = useNavigate();
  const { user, hasRole } = usePermissions();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Viewers have the lowest role level (0), so anyone can access this
    if (!user) {
      navigate('/login');
      return;
    }
    setLoading(false);
  }, [user, navigate]);

  const handleTabChange = (newValue) => {
    setActiveTab(newValue);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <DashboardLayout
      title="Viewer Dashboard"
      menuItems={menuItems}
      user={user}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {/* Welcome Message */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Welcome, {user?.name}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View league information, fixtures, results, and statistics.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Tab Content */}
      <Box>
        {activeTab === 0 && (
          <Box>
            {/* Quick Stats */}
            <ViewerQuickStats />

            {/* Quick Actions */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Navigation
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<LeagueIcon />}
                      onClick={() => navigate('/leagues')}
                    >
                      View Leagues
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<TeamsIcon />}
                      onClick={() => navigate('/teams')}
                    >
                      View Teams
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<FixturesIcon />}
                      onClick={() => navigate('/fixtures')}
                    >
                      View Fixtures
                    </Button>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<StatsIcon />}
                      onClick={() => navigate('/statistics')}
                    >
                      View Statistics
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Upcoming Fixtures */}
            <ViewerUpcomingFixtures />
          </Box>
        )}
        {activeTab === 1 && <ViewerRecentMatches />}
        {activeTab === 2 && <ViewerLeagueStandings />}
        {activeTab === 3 && (
          <Box>
            <Typography variant="body1" sx={{ mb: 2 }}>
              View detailed statistics by navigating to the Statistics page.
            </Typography>
            <Button
              variant="contained"
              startIcon={<StatsIcon />}
              onClick={() => navigate('/statistics')}
            >
              Go to Statistics
            </Button>
          </Box>
        )}
      </Box>
    </DashboardLayout>
  );
};

export default ViewerDashboard;
