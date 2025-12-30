import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Paper,
  Tooltip,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as ActivateIcon,
  Stop as DeactivateIcon,
  CalendarMonth as CalendarIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import api from '../../../services/api';

const LeagueSeasonManagement = ({ leagueId }) => {
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingSeason, setEditingSeason] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    startDate: null,
    endDate: null,
    status: 'upcoming',
    registrationDeadline: null,
    maxTeamsPerDivision: 20
  });

  useEffect(() => {
    fetchSeasons();
  }, [leagueId]);

  const fetchSeasons = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/seasons?league=${leagueId}`);
      setSeasons(response.data.data || []);
    } catch (err) {
      setError('Failed to fetch seasons');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (season = null) => {
    if (season) {
      setEditingSeason(season);
      setFormData({
        name: season.name,
        startDate: new Date(season.startDate),
        endDate: new Date(season.endDate),
        status: season.status,
        registrationDeadline: season.registrationDeadline ? new Date(season.registrationDeadline) : null,
        maxTeamsPerDivision: season.maxTeamsPerDivision || 20
      });
    } else {
      setEditingSeason(null);
      setFormData({
        name: '',
        startDate: null,
        endDate: null,
        status: 'upcoming',
        registrationDeadline: null,
        maxTeamsPerDivision: 20
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingSeason(null);
  };

  const handleSubmit = async () => {
    try {
      const seasonData = {
        ...formData,
        league: leagueId
      };

      if (editingSeason) {
        await api.put(`/seasons/${editingSeason._id}`, seasonData);
        setSuccess('Season updated successfully');
      } else {
        await api.post('/seasons', seasonData);
        setSuccess('Season created successfully');
      }

      handleCloseDialog();
      fetchSeasons();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save season');
    }
  };

  const handleStatusChange = async (seasonId, newStatus) => {
    try {
      await api.put(`/seasons/${seasonId}/status`, { status: newStatus });
      setSuccess(`Season ${newStatus} successfully`);
      fetchSeasons();
    } catch (err) {
      setError('Failed to update season status');
    }
  };

  const handleDelete = async (seasonId) => {
    if (window.confirm('Are you sure you want to delete this season?')) {
      try {
        await api.delete(`/seasons/${seasonId}`);
        setSuccess('Season deleted successfully');
        fetchSeasons();
      } catch (err) {
        setError('Failed to delete season');
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      upcoming: 'info',
      registration: 'warning',
      active: 'success',
      completed: 'default'
    };
    return colors[status] || 'default';
  };

  const getSeasonStats = (season) => {
    return {
      divisions: season.divisions?.length || 0,
      teams: season.teams?.length || 0,
      fixtures: season.fixtures?.length || 0
    };
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={600}>
          Season Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            px: 3
          }}
        >
          Create Season
        </Button>
      </Box>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Seasons Grid */}
      <Grid container spacing={3}>
        {seasons.map((season) => {
          const stats = getSeasonStats(season);
          return (
            <Grid item xs={12} md={6} lg={4} key={season._id}>
              <Card
                sx={{
                  borderRadius: 3,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
                  }
                }}
              >
                <CardContent>
                  {/* Header */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" fontWeight={600} gutterBottom>
                        {season.name}
                      </Typography>
                      <Chip
                        label={season.status.toUpperCase()}
                        color={getStatusColor(season.status)}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>
                    <Box>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleOpenDialog(season)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => handleDelete(season._id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  {/* Dates */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <CalendarIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                      {new Date(season.startDate).toLocaleDateString()} - {new Date(season.endDate).toLocaleDateString()}
                    </Typography>
                    {season.registrationDeadline && (
                      <Typography variant="caption" color="text.secondary">
                        Registration: {new Date(season.registrationDeadline).toLocaleDateString()}
                      </Typography>
                    )}
                  </Box>

                  {/* Stats */}
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={4}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" fontWeight={600}>
                          {stats.divisions}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Divisions
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" fontWeight={600}>
                          {stats.teams}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Teams
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" fontWeight={600}>
                          {stats.fixtures}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Fixtures
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Actions */}
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {season.status !== 'active' && (
                      <Button
                        size="small"
                        variant="outlined"
                        color="success"
                        startIcon={<ActivateIcon />}
                        onClick={() => handleStatusChange(season._id, 'active')}
                        fullWidth
                      >
                        Activate
                      </Button>
                    )}
                    {season.status === 'active' && (
                      <Button
                        size="small"
                        variant="outlined"
                        color="warning"
                        startIcon={<DeactivateIcon />}
                        onClick={() => handleStatusChange(season._id, 'completed')}
                        fullWidth
                      >
                        Complete
                      </Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {seasons.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
          <CalendarIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Seasons Yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Create your first season to start managing the league
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            Create Season
          </Button>
        </Paper>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingSeason ? 'Edit Season' : 'Create New Season'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Season Name"
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., 2024-25 Season"
            />

            <TextField
              label="Start Date"
              type="date"
              fullWidth
              value={formData.startDate ? new Date(formData.startDate).toISOString().split('T')[0] : ''}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="End Date"
              type="date"
              fullWidth
              value={formData.endDate ? new Date(formData.endDate).toISOString().split('T')[0] : ''}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Registration Deadline"
              type="date"
              fullWidth
              value={formData.registrationDeadline ? new Date(formData.registrationDeadline).toISOString().split('T')[0] : ''}
              onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />

            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                label="Status"
              >
                <MenuItem value="upcoming">Upcoming</MenuItem>
                <MenuItem value="registration">Registration Open</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Max Teams Per Division"
              type="number"
              fullWidth
              value={formData.maxTeamsPerDivision}
              onChange={(e) => setFormData({ ...formData, maxTeamsPerDivision: parseInt(e.target.value) })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingSeason ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeagueSeasonManagement;
