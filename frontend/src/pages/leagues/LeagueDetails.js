import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Add as AddIcon
} from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import { ROLES } from '../../utils/permissions';
import api from '../../services/api';

const LeagueDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [league, setLeague] = useState(null);
  const [stats, setStats] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteDialog, setDeleteDialog] = useState(false);

  useEffect(() => {
    fetchLeagueData();
  }, [id]);

  const fetchLeagueData = async () => {
    try {
      setLoading(true);
      const [leagueRes, statsRes, seasonsRes] = await Promise.all([
        api.get(`/leagues/${id}`),
        api.get(`/leagues/${id}/stats`),
        api.get(`/leagues/${id}/seasons`)
      ]);
      setLeague(leagueRes.data.data);
      setStats(statsRes.data.data);
      setSeasons(seasonsRes.data.data);
    } catch (err) {
      setError('Failed to fetch league data');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/leagues/${id}`);
      navigate('/leagues');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete league');
      setDeleteDialog(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get(`/leagues/${id}/export`);
      const dataStr = JSON.stringify(response.data.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${league.name.replace(/\s+/g, '_')}_export.json`;
      link.click();
    } catch (err) {
      setError('Failed to export league data');
    }
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (!league) return <Typography>League not found</Typography>;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">{league.name}</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <PermissionGate permission="league:read">
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={handleExport}
            >
              Export
            </Button>
          </PermissionGate>
          <PermissionGate permission="league:update">
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/leagues/${id}/edit`)}
            >
              Edit
            </Button>
          </PermissionGate>
          <PermissionGate minRole={ROLES.SUPERADMIN}>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={() => setDeleteDialog(true)}
            >
              Delete
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        {/* League Information */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              League Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Country
                </Typography>
                <Typography variant="body1">{league.country}</Typography>
              </Grid>
              {league.region && (
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Region
                  </Typography>
                  <Typography variant="body1">{league.region}</Typography>
                </Grid>
              )}
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Description
                </Typography>
                <Typography variant="body1">
                  {league.description || 'No description'}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Chip
                  label={league.isActive ? 'Active' : 'Inactive'}
                  color={league.isActive ? 'success' : 'default'}
                />
              </Grid>
            </Grid>

            <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
              League Settings
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <Typography variant="body2" color="text.secondary">
                  Points for Win
                </Typography>
                <Typography variant="body1">
                  {league.settings.pointsForWin}
                </Typography>
              </Grid>
              <Grid item xs={4}>
                <Typography variant="body2" color="text.secondary">
                  Points for Draw
                </Typography>
                <Typography variant="body1">
                  {league.settings.pointsForDraw}
                </Typography>
              </Grid>
              <Grid item xs={4}>
                <Typography variant="body2" color="text.secondary">
                  Max Teams/Division
                </Typography>
                <Typography variant="body1">
                  {league.settings.maxTeamsPerDivision}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Statistics */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Statistics
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {stats && (
              <List>
                <ListItem>
                  <ListItemText
                    primary="Total Seasons"
                    secondary={stats.totalSeasons}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Active Seasons"
                    secondary={stats.activeSeasons}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Total Teams"
                    secondary={stats.totalTeams}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Total Divisions"
                    secondary={stats.totalDivisions}
                  />
                </ListItem>
              </List>
            )}
          </Paper>
        </Grid>

        {/* Seasons */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Seasons</Typography>
              <PermissionGate permission="season:create">
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => navigate(`/leagues/${id}/seasons/create`)}
                >
                  Add Season
                </Button>
              </PermissionGate>
            </Box>
            <Divider sx={{ mb: 2 }} />
            
            {seasons.length > 0 ? (
              <List>
                {seasons.map((season) => (
                  <ListItem
                    key={season._id}
                    button
                    onClick={() => navigate(`/seasons/${season._id}`)}
                  >
                    <ListItemText
                      primary={season.name}
                      secondary={`${new Date(season.startDate).toLocaleDateString()} - ${new Date(season.endDate).toLocaleDateString()}`}
                    />
                    <Chip
                      label={season.status}
                      color={season.status === 'active' ? 'success' : 'default'}
                      size="small"
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography color="text.secondary">No seasons yet</Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete League</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this league? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeagueDetails;
