import React, { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography, CircularProgress } from '@mui/material';
import {
  Event as FixtureIcon,
  CheckCircle as CompletedIcon,
  Schedule as UpcomingIcon,
  AttachMoney as EarningsIcon
} from '@mui/icons-material';
import api from '../../../services/api';

const RefereeQuickStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuickStats();
  }, []);

  const fetchQuickStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/referee-dashboard/overview');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching quick stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  if (!stats) return null;

  const statCards = [
    {
      title: 'Available Fixtures',
      value: stats?.fixtures?.available || 0,
      change: stats?.fixtures?.thisWeek || 0,
      subtitle: 'This Week',
      icon: FixtureIcon,
      color: '#3b82f6',
      bgColor: 'rgba(59, 130, 246, 0.1)'
    },
    {
      title: 'My Assignments',
      value: stats?.assignments?.total || 0,
      change: stats?.assignments?.upcoming || 0,
      subtitle: 'Upcoming',
      icon: UpcomingIcon,
      color: '#10b981',
      bgColor: 'rgba(16, 185, 129, 0.1)'
    },
    {
      title: 'Completed',
      value: stats?.assignments?.completed || 0,
      change: stats?.assignments?.thisMonth || 0,
      subtitle: 'This Month',
      icon: CompletedIcon,
      color: '#f59e0b',
      bgColor: 'rgba(245, 158, 11, 0.1)'
    },
    {
      title: 'Earnings',
      value: `$${stats?.earnings?.total || 0}`,
      change: stats?.earnings?.pending || 0,
      subtitle: 'Pending',
      icon: EarningsIcon,
      color: '#8b5cf6',
      bgColor: 'rgba(139, 92, 246, 0.1)'
    }
  ];

  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      {statCards.map((stat, index) => {
        const Icon = stat.icon;

        return (
          <Grid item xs={12} sm={6} lg={3} key={index}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: '12px',
                border: '1px solid',
                borderColor: 'divider',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 16px rgba(0,0,0,0.08)'
                }
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '10px',
                    bgcolor: stat.bgColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Icon sx={{ color: stat.color, fontSize: 20 }} />
                </Box>
                <Box
                  sx={{
                    px: 1,
                    py: 0.5,
                    borderRadius: '6px',
                    bgcolor: 'rgba(16, 185, 129, 0.1)'
                  }}
                >
                  <Typography
                    variant="caption"
                    fontWeight={600}
                    sx={{ color: '#10b981', fontSize: '0.7rem' }}
                  >
                    {stat.change} {stat.subtitle}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
                {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                {stat.title}
              </Typography>
            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default RefereeQuickStats;
