import React, { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography, CircularProgress } from '@mui/material';
import {
  Groups as TeamIcon,
  Event as FixtureIcon,
  SportsSoccer as MatchIcon,
  People as PlayerIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon
} from '@mui/icons-material';
import api from '../../../services/api';

const LeagueAdminQuickStats = ({ leagueId }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (leagueId) {
      fetchQuickStats();
    }
  }, [leagueId]);

  const fetchQuickStats = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/league-admin/${leagueId}/overview`);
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
      title: 'Total Teams',
      value: stats?.teams?.total || 0,
      change: stats?.teams?.active || 0,
      subtitle: 'Active',
      icon: TeamIcon,
      color: '#3b82f6',
      bgColor: 'rgba(59, 130, 246, 0.1)'
    },
    {
      title: 'Fixtures',
      value: stats?.fixtures?.total || 0,
      change: stats?.fixtures?.upcoming || 0,
      subtitle: 'Upcoming',
      icon: FixtureIcon,
      color: '#10b981',
      bgColor: 'rgba(16, 185, 129, 0.1)'
    },
    {
      title: 'Matches Played',
      value: stats?.fixtures?.completed || 0,
      change: stats?.fixtures?.completionRate || 0,
      subtitle: 'Completion',
      icon: MatchIcon,
      color: '#f59e0b',
      bgColor: 'rgba(245, 158, 11, 0.1)'
    },
    {
      title: 'Total Players',
      value: stats?.players?.total || 0,
      change: stats?.players?.active || 0,
      subtitle: 'Active',
      icon: PlayerIcon,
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
                {stat.value.toLocaleString()}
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

export default LeagueAdminQuickStats;
