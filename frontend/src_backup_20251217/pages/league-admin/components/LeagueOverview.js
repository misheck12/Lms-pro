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
  Avatar,
  Paper,
  Select,
  MenuItem,
  useTheme
} from '@mui/material';
import {
  Groups as TeamsIcon,
  CalendarToday as FixturesIcon,
  SportsScore as RefereeIcon,
  EmojiEvents as TrophyIcon,
  TrendingUp as TrendingIcon,
  NavigateNext as NavigateNextIcon
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useNavigate } from 'react-router-dom';

const MetricCard = ({ title, value, subtext, badge, badgeColor, accentColor, icon: Icon }) => {
  const theme = useTheme();
  
  return (
    <Card sx={{ 
      height: '100%', 
      position: 'relative',
      overflow: 'visible',
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': { 
        transform: 'translateY(-4px)',
        boxShadow: theme.shadows[4]
      }
    }}>
      <Box sx={{
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 6,
        bgcolor: accentColor,
        borderTopLeftRadius: theme.shape.borderRadius,
        borderBottomLeftRadius: theme.shape.borderRadius
      }} />
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Typography variant="overline" color="text.secondary" fontWeight={600} sx={{ letterSpacing: 1 }}>
          {title.toUpperCase()}
        </Typography>
        <Box sx={{ my: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h3" sx={{ color: theme.palette.text.primary }}>
            {value}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {subtext}
          </Typography>
          {badge && (
            <Chip
              label={badge}
              size="small"
              sx={{
                bgcolor: badgeColor || accentColor,
                color: 'white',
                height: 24,
                fontSize: '0.75rem'
              }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

const ActivityItem = ({ title, time, type }) => {
  const theme = useTheme();

  const getIcon = () => {
    switch (type) {
      case 'team': return <TeamsIcon fontSize="small" />;
      case 'match': return <TrendingIcon fontSize="small" />;
      case 'referee': return <RefereeIcon fontSize="small" />;
      default: return <NavigateNextIcon fontSize="small" />;
    }
  };

  const getColor = () => {
    switch (type) {
      case 'team': return theme.palette.dashboard.teams;
      case 'match': return theme.palette.dashboard.fixtures;
      case 'referee': return theme.palette.dashboard.referees;
      default: return theme.palette.text.secondary;
    }
  };

  return (
    <Paper 
      elevation={0}
      sx={{ 
        p: 2, 
        mb: 2, 
        bgcolor: theme.palette.background.default,
        border: 'none',
        display: 'flex', 
        alignItems: 'center',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
        '&:hover': { bgcolor: theme.palette.action.hover }
      }}
    >
      <Avatar sx={{ 
        width: 32, 
        height: 32, 
        bgcolor: theme.palette.background.paper, 
        color: getColor(), 
        mr: 2, 
        border: `1px solid ${theme.palette.divider}` 
      }}>
        {getIcon()}
      </Avatar>
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle2" sx={{ lineHeight: 1.2, mb: 0.5 }}>
          {title}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {time}
        </Typography>
      </Box>
      <NavigateNextIcon color="action" fontSize="small" sx={{ opacity: 0.5 }} />
    </Paper>
  );
};

const LeagueOverview = ({ leagueId }) => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overview, setOverview] = useState(null);
  const [timeRange, setTimeRange] = useState('12h');

  useEffect(() => {
    if (leagueId) fetchOverview();
  }, [leagueId]);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      // In production, uncomment the API call
      /*
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/league-admin/${leagueId}/overview`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOverview(response.data.data);
      */
     
      // Mock data to match screenshot fidelity for now
      setTimeout(() => {
        setOverview({
          stats: {
             teams: { total: 24, active: 22 },
             fixtures: { total: 156, completed: 89, percentage: 57 },
             referees: { total: 18, active: 16 },
             divisions: { total: 3, currentSeason: '2024/25' }
          },
          chartData: [
            { name: 'Jan', registrations: 289, fixtures: 496 },
            { name: 'Feb', registrations: 312, fixtures: 381 },
            { name: 'Mar', registrations: 298, fixtures: 449 },
            { name: 'Apr', registrations: 334, fixtures: 512 },
          ],
          recentActivity: [
            { id: 1, title: 'Cape Town United registered', time: '2 hours ago', type: 'team' },
            { id: 2, title: 'Match 156 score verified', time: '4 hours ago', type: 'match' },
            { id: 3, title: 'John Doe assigned to Match 157', time: '5 hours ago', type: 'referee' },
            { id: 4, title: 'Johannesburg FC updated roster', time: '1 day ago', type: 'team' }
          ]
        });
        setLoading(false);
      }, 800);

    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch overview');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4, height: 400, alignItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!overview) return null;

  return (
    <Box>
      {/* Metric Cards Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Teams"
            value={overview.stats.teams.active}
            subtext={`${overview.stats.teams.total} total`}
            badge="+8%"
            badgeColor={theme.palette.dashboard.fixtures} // Green for success
            accentColor={theme.palette.dashboard.teams}
            icon={TeamsIcon}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Fixtures"
            value={overview.stats.fixtures.completed}
            subtext={`${overview.stats.fixtures.percentage}% complete`}
            badge={overview.stats.fixtures.total}
            badgeColor={theme.palette.dashboard.fixtures}
            accentColor={theme.palette.dashboard.fixtures}
            icon={FixturesIcon}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Referees"
            value={overview.stats.referees.active}
            subtext={`${overview.stats.referees.total} total pool`}
            badge="Active"
            badgeColor={theme.palette.dashboard.fixtures}
            accentColor={theme.palette.dashboard.referees}
            icon={RefereeIcon}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Divisions"
            value={overview.stats.divisions.total}
            subtext="Current season"
            badge={overview.stats.divisions.currentSeason}
            badgeColor={theme.palette.dashboard.fixtures}
            accentColor={theme.palette.dashboard.divisions}
            icon={TrophyIcon}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Main Chart Section */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3, height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                  <Typography variant="h6">
                    League Activity
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Registration and fixture trends
                  </Typography>
                </Box>
                <Select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  size="small"
                  sx={{ borderRadius: 2, bgcolor: theme.palette.background.default }}
                >
                  <MenuItem value="12h">Last 12 hours</MenuItem>
                  <MenuItem value="24h">Last 24 hours</MenuItem>
                  <MenuItem value="7d">Last 7 days</MenuItem>
                </Select>
              </Box>

              {/* Legend */}
              <Box sx={{ display: 'flex', gap: 3, justifyContent: 'flex-end', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: theme.palette.dashboard.teams }} />
                  <Typography variant="caption" fontWeight={600}>Registrations</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: theme.palette.dashboard.fixtures }} />
                  <Typography variant="caption" fontWeight={600}>Fixtures</Typography>
                </Box>
              </Box>

              {/* Chart */}
              <Box sx={{ height: 350, width: '100%' }}>
                <ResponsiveContainer>
                  <BarChart data={overview.chartData} layout="vertical" barSize={40} barGap={4}>
                    <CartesianGrid horizontal={false} stroke={theme.palette.divider} />
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      axisLine={false} 
                      tickLine={false}
                      width={50}
                      tick={{ fill: theme.palette.text.secondary, fontSize: 13 }}
                    />
                    <Tooltip 
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ 
                        borderRadius: 8, 
                        border: 'none', 
                        boxShadow: theme.shadows[3],
                        backgroundColor: theme.palette.background.paper
                      }}
                    />
                    <Bar dataKey="registrations" name="Registrations" radius={[0, 4, 4, 0]}>
                      {overview.chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={theme.palette.dashboard.chartRegistrations} />
                      ))}
                    </Bar>
                    <Bar dataKey="fixtures" name="Fixtures" radius={[0, 4, 4, 0]}>
                      {overview.chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={theme.palette.dashboard.chartFixtures} />
                      ))} 
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity Sidebar */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Recent Activity
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Latest events and updates
              </Typography>

              <Box sx={{ mt: 2 }}>
                {overview.recentActivity.map((activity) => (
                  <ActivityItem 
                    key={activity.id}
                    title={activity.title}
                    time={activity.time}
                    type={activity.type}
                  />
                ))}
              </Box>
              
              <Box sx={{ mt: 2, textAlign: 'center' }}>
                 <Typography 
                   variant="button" 
                   sx={{ 
                     color: theme.palette.primary.main, 
                     cursor: 'pointer',
                     fontWeight: 600,
                     fontSize: '0.8rem',
                     borderBottom: `1px solid ${theme.palette.primary.main}00`,
                     transition: 'border-color 0.2s',
                     '&:hover': { borderBottomColor: theme.palette.primary.main }
                   }}
                 >
                   View All Activity
                 </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default LeagueOverview;
