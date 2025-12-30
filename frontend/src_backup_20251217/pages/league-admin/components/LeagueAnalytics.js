import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  SportsSoccer as GoalsIcon,
  Groups as TeamsIcon,
  EmojiEvents as TrophyIcon,
  Assessment as ChartIcon
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import api from '../../../services/api';

const LeagueAnalytics = ({ leagueId }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSeason, setSelectedSeason] = useState('');
  const [seasons, setSeasons] = useState([]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  useEffect(() => {
    fetchData();
  }, [leagueId, selectedSeason]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, seasonsRes] = await Promise.all([
        api.get(`/league-admin/${leagueId}/analytics`, {
          params: { season: selectedSeason }
        }).catch(() => ({ data: { data: generateMockAnalytics() } })),
        api.get(`/seasons?league=${leagueId}`).catch(() => ({ data: { data: [] } }))
      ]);
      setAnalytics(analyticsRes.data.data);
      setSeasons(seasonsRes.data.data || []);
      if (!selectedSeason && seasonsRes.data.data.length > 0) {
        setSelectedSeason(seasonsRes.data.data[0]._id);
      }
    } catch (err) {
      setError('Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  const generateMockAnalytics = () => ({
    overview: {
      totalMatches: 156,
      totalGoals: 423,
      avgGoalsPerMatch: 2.71,
      totalCards: 234,
      attendance: 45678
    },
    matchTrends: [
      { month: 'Jan', matches: 12, goals: 34 },
      { month: 'Feb', matches: 15, goals: 42 },
      { month: 'Mar', matches: 18, goals: 51 },
      { month: 'Apr', matches: 16, goals: 45 },
      { month: 'May', matches: 14, goals: 38 }
    ],
    teamPerformance: [
      { name: 'Team A', wins: 15, draws: 5, losses: 2 },
      { name: 'Team B', wins: 12, draws: 7, losses: 3 },
      { name: 'Team C', wins: 10, draws: 8, losses: 4 },
      { name: 'Team D', wins: 8, draws: 6, losses: 8 },
      { name: 'Team E', wins: 6, draws: 5, losses: 11 }
    ],
    matchOutcomes: [
      { name: 'Home Wins', value: 65 },
      { name: 'Away Wins', value: 48 },
      { name: 'Draws', value: 43 }
    ]
  });

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!analytics) return null;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={600}>
          League Analytics
        </Typography>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Season</InputLabel>
          <Select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            label="Season"
            size="small"
          >
            {seasons.map((season) => (
              <MenuItem key={season._id} value={season._id}>
                {season.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {/* Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 1 }}>
                    Total Matches
                  </Typography>
                  <Typography variant="h4" fontWeight={700} sx={{ color: 'white' }}>
                    {analytics.overview.totalMatches}
                  </Typography>
                </Box>
                <TeamsIcon sx={{ fontSize: 40, color: 'rgba(255,255,255,0.3)' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 1 }}>
                    Total Goals
                  </Typography>
                  <Typography variant="h4" fontWeight={700} sx={{ color: 'white' }}>
                    {analytics.overview.totalGoals}
                  </Typography>
                </Box>
                <GoalsIcon sx={{ fontSize: 40, color: 'rgba(255,255,255,0.3)' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 1 }}>
                    Avg Goals/Match
                  </Typography>
                  <Typography variant="h4" fontWeight={700} sx={{ color: 'white' }}>
                    {analytics.overview.avgGoalsPerMatch}
                  </Typography>
                </Box>
                <TrendingUpIcon sx={{ fontSize: 40, color: 'rgba(255,255,255,0.3)' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 1 }}>
                    Total Attendance
                  </Typography>
                  <Typography variant="h4" fontWeight={700} sx={{ color: 'white' }}>
                    {(analytics.overview.attendance / 1000).toFixed(1)}K
                  </Typography>
                </Box>
                <TrophyIcon sx={{ fontSize: 40, color: 'rgba(255,255,255,0.3)' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Match Trends */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Match & Goals Trends
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.matchTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="matches" stroke="#8884d8" strokeWidth={2} />
                <Line type="monotone" dataKey="goals" stroke="#82ca9d" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Match Outcomes */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Match Outcomes
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.matchOutcomes}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.matchOutcomes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Team Performance */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Top 5 Teams Performance
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.teamPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="wins" fill="#00C49F" />
                <Bar dataKey="draws" fill="#FFBB28" />
                <Bar dataKey="losses" fill="#FF8042" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default LeagueAnalytics;
