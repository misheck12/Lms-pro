import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  LinearProgress,
  Chip,
  Alert,
  IconButton,
  Tooltip,
  Divider
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  People as PeopleIcon,
  SportsSoccer as LeagueIcon,
  Groups as TeamsIcon,
  CalendarMonth as FixturesIcon,
  CheckCircle as HealthyIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
  Storage as DatabaseIcon,
  Memory as MemoryIcon,
  Speed as CpuIcon
} from '@mui/icons-material';
import api from '../../../services/api';

const SystemMetrics = () => {
  const [metrics, setMetrics] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    fetchData();
  }, [timeRange]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [metricsRes, healthRes] = await Promise.all([
        api.get(`/superadmin/metrics?timeRange=${timeRange}`),
        api.get('/superadmin/health')
      ]);

      setMetrics(metricsRes.data.data);
      setHealth(healthRes.data.data);
      setError('');
    } catch (err) {
      setError('Failed to load system metrics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const MetricCard = ({ title, value, subtitle, icon, trend, color = 'primary' }) => (
    <Card 
      elevation={0}
      sx={{ 
        height: '100%',
        borderRadius: '16px',
        border: '1px solid',
        borderColor: 'divider',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 24px rgba(0,0,0,0.05)'
        }
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box 
            sx={{ 
              p: 1.5, 
              borderRadius: '12px', 
              bgcolor: `${color}.lighter`,
              color: `${color}.main`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {icon}
          </Box>
          {trend && (
            <Box 
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                bgcolor: parseFloat(trend) >= 0 ? 'success.lighter' : 'error.lighter',
                color: parseFloat(trend) >= 0 ? 'success.main' : 'error.main',
                px: 1,
                py: 0.5,
                borderRadius: '20px'
              }}
            >
              {parseFloat(trend) >= 0 ? (
                <TrendingUpIcon fontSize="small" sx={{ fontSize: 16 }} />
              ) : (
                <TrendingDownIcon fontSize="small" sx={{ fontSize: 16 }} />
              )}
              <Typography variant="caption" fontWeight={700} sx={{ ml: 0.5 }}>
                {Math.abs(trend)}%
              </Typography>
            </Box>
          )}
        </Box>

        <Typography variant="h4" fontWeight={700} color="text.primary" sx={{ mb: 0.5 }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* System Health Status */}
      {health && (
        <Card 
          elevation={0} 
          sx={{ 
            mb: 4, 
            borderRadius: '16px',
            border: '1px solid',
            borderColor: health.status === 'healthy' ? 'success.light' : 'warning.light',
            background: health.status === 'healthy' 
              ? 'linear-gradient(to right, rgba(46, 204, 113, 0.1), rgba(255, 255, 255, 0))'
              : 'linear-gradient(to right, rgba(241, 196, 15, 0.1), rgba(255, 255, 255, 0))'
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Box 
                  sx={{ 
                    width: 56, 
                    height: 56, 
                    borderRadius: '50%', 
                    bgcolor: health.status === 'healthy' ? 'success.lighter' : 'warning.lighter',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: health.status === 'healthy' ? 'success.main' : 'warning.main'
                  }}
                >
                  {health.status === 'healthy' ? (
                    <HealthyIcon sx={{ fontSize: 32 }} />
                  ) : (
                    <WarningIcon sx={{ fontSize: 32 }} />
                  )}
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={700} color="text.primary">
                    System Status: {health.status.toUpperCase()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Last checked: {new Date(health.timestamp).toLocaleString()}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Chip 
                  label={health.status === 'healthy' ? 'All Systems Operational' : 'Issues Detected'} 
                  color={health.status === 'healthy' ? 'success' : 'warning'}
                  variant="outlined"
                  sx={{ fontWeight: 600, borderRadius: '8px' }}
                />
                <Tooltip title="Refresh Data">
                  <IconButton 
                    onClick={fetchData} 
                    sx={{ 
                      bgcolor: 'background.paper', 
                      border: '1px solid', 
                      borderColor: 'divider',
                      '&:hover': { bgcolor: 'action.hover' }
                    }}
                  >
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Main Metrics */}
      {metrics && (
        <>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Total Users"
                value={metrics.users.total}
                subtitle={`${metrics.users.active} active`}
                icon={<PeopleIcon sx={{ fontSize: 32 }} />}
                trend={metrics.users.growth}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Total Leagues"
                value={metrics.leagues.total}
                subtitle={`${metrics.leagues.active} active`}
                icon={<LeagueIcon sx={{ fontSize: 32 }} />}
                trend={metrics.leagues.growth}
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Total Teams"
                value={metrics.teams.total}
                subtitle={`${metrics.teams.new} new this period`}
                icon={<TeamsIcon sx={{ fontSize: 32 }} />}
                trend={metrics.teams.growth}
                color="info"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Total Fixtures"
                value={metrics.fixtures.total}
                subtitle={`${metrics.fixtures.upcoming} upcoming`}
                icon={<FixturesIcon sx={{ fontSize: 32 }} />}
                color="warning"
              />
            </Grid>
          </Grid>

          {/* Users by Role */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Users by Role
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                {metrics.users.byRole.map((roleData) => (
                  <Grid item xs={12} sm={6} md={4} key={roleData._id}>
                    <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Role {roleData._id}
                      </Typography>
                      <Typography variant="h5" fontWeight={600}>
                        {roleData.count}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={(roleData.count / metrics.users.total) * 100}
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          {/* Activity Metrics */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                System Activity
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Total Actions
                    </Typography>
                    <Typography variant="h4" fontWeight={600}>
                      {metrics.activity.total}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Failed Actions
                    </Typography>
                    <Typography variant="h4" fontWeight={600} color="error">
                      {metrics.activity.failed}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Success Rate
                    </Typography>
                    <Typography variant="h4" fontWeight={600} color="success.main">
                      {metrics.activity.successRate}%
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* System Resources */}
          {health && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <DatabaseIcon sx={{ mr: 1, color: 'primary.main' }} />
                      <Typography variant="h6" fontWeight={600}>
                        Database
                      </Typography>
                    </Box>
                    <Box sx={{ mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Size: {metrics.database.size}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Collections: {metrics.database.collections}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Indexes: {metrics.database.indexes}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Avg Object Size: {metrics.database.avgObjSize}
                      </Typography>
                    </Box>
                    <Chip
                      label={health.database.connected ? 'Connected' : 'Disconnected'}
                      color={health.database.connected ? 'success' : 'error'}
                      size="small"
                    />
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <MemoryIcon sx={{ mr: 1, color: 'info.main' }} />
                      <Typography variant="h6" fontWeight={600}>
                        Memory
                      </Typography>
                    </Box>
                    <Box sx={{ mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Heap Used: {health.memory.heapUsed}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Heap Total: {health.memory.heapTotal}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        RSS: {health.memory.rss}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        External: {health.memory.external}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <CpuIcon sx={{ mr: 1, color: 'warning.main' }} />
                      <Typography variant="h6" fontWeight={600}>
                        System
                      </Typography>
                    </Box>
                    <Box sx={{ mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Platform: {health.system.platform}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        CPUs: {health.system.cpus}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Memory: {health.system.totalMemory}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Free Memory: {health.system.freeMemory}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Uptime: {health.system.uptime}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </>
      )}
    </Box>
  );
};

export default SystemMetrics;
