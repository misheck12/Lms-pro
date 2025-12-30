import { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Grid, Box, CircularProgress } from '@mui/material';
import {
  Sports as LeagueIcon,
  Group as TeamsIcon,
  CalendarMonth as FixturesIcon,
  CheckCircle as CompletedIcon
} from '@mui/icons-material';
import axios from 'axios';

const ViewerQuickStats = () => {
  const [stats, setStats] = useState({
    totalLeagues: 0,
    totalTeams: 0,
    upcomingFixtures: 0,
    completedMatches: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch summary statistics
        const response = await axios.get('/api/v1/leagues');
        const leagues = response.data;
        
        setStats({
          totalLeagues: leagues.length,
          totalTeams: 0, // Can be calculated from leagues data
          upcomingFixtures: 0,
          completedMatches: 0
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Active Leagues',
      value: stats.totalLeagues,
      icon: LeagueIcon,
      color: '#1976d2'
    },
    {
      title: 'Total Teams',
      value: stats.totalTeams || 'N/A',
      icon: TeamsIcon,
      color: '#2e7d32'
    },
    {
      title: 'Upcoming Fixtures',
      value: stats.upcomingFixtures || 'N/A',
      icon: FixturesIcon,
      color: '#ed6c02'
    },
    {
      title: 'Completed Matches',
      value: stats.completedMatches || 'N/A',
      icon: CompletedIcon,
      color: '#9c27b0'
    }
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      bgcolor: `${stat.color}20`,
                      borderRadius: 2,
                      p: 1,
                      mr: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Icon sx={{ color: stat.color, fontSize: 28 }} />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {stat.title}
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight="bold">
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default ViewerQuickStats;
