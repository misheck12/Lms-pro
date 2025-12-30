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
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Paper,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Autocomplete,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Groups as TeamsIcon,
  EmojiEvents as TrophyIcon,
  ViewList as ViewListIcon
} from '@mui/icons-material';
import api from '../../../services/api';

const LeagueDivisionManagement = ({ leagueId }) => {
  const [divisions, setDivisions] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [openTeamsDialog, setOpenTeamsDialog] = useState(false);
  const [editingDivision, setEditingDivision] = useState(null);
  const [selectedDivision, setSelectedDivision] = useState(null);
  const [selectedTeams, setSelectedTeams] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    season: '',
    tier: 1,
    maxTeams: 20,
    minTeams: 10
  });

  useEffect(() => {
    fetchData();
  }, [leagueId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [divisionsRes, seasonsRes, teamsRes] = await Promise.all([
        api.get(`/divisions?league=${leagueId}`),
        api.get(`/seasons?league=${leagueId}`),
        api.get(`/teams?league=${leagueId}`)
      ]);
      setDivisions(divisionsRes.data.data || []);
      setSeasons(seasonsRes.data.data || []);
      setTeams(teamsRes.data.data || []);
    } catch (err) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (division = null) => {
    if (division) {
      setEditingDivision(division);
      setFormData({
        name: division.name,
        season: division.season._id || division.season,
        tier: division.tier || 1,
        maxTeams: division.maxTeams || 20,
        minTeams: division.minTeams || 10
      });
    } else {
      setEditingDivision(null);
      setFormData({
        name: '',
        season: seasons[0]?._id || '',
        tier: 1,
        maxTeams: 20,
        minTeams: 10
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingDivision(null);
  };

  const handleSubmit = async () => {
    try {
      const divisionData = {
        ...formData,
        league: leagueId
      };

      if (editingDivision) {
        await api.put(`/divisions/${editingDivision._id}`, divisionData);
        setSuccess('Division updated successfully');
      } else {
        await api.post('/divisions', divisionData);
        setSuccess('Division created successfully');
      }

      handleCloseDialog();
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save division');
    }
  };

  const handleDelete = async (divisionId) => {
    if (window.confirm('Are you sure you want to delete this division?')) {
      try {
        await api.delete(`/divisions/${divisionId}`);
        setSuccess('Division deleted successfully');
        fetchData();
      } catch (err) {
        setError('Failed to delete division');
      }
    }
  };

  const handleOpenTeamsDialog = (division) => {
    setSelectedDivision(division);
    const divisionTeams = teams.filter(t => t.division === division._id);
    setSelectedTeams(divisionTeams);
    setOpenTeamsDialog(true);
  };

  const handleAssignTeams = async () => {
    try {
      await api.post(`/divisions/${selectedDivision._id}/teams`, {
        teams: selectedTeams.map(t => t._id)
      });
      setSuccess('Teams assigned successfully');
      setOpenTeamsDialog(false);
      fetchData();
    } catch (err) {
      setError('Failed to assign teams');
    }
  };

  const getDivisionTeams = (divisionId) => {
    return teams.filter(t => t.division === divisionId);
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
          Division Management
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
          Create Division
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

      {/* Divisions Grid */}
      <Grid container spacing={3}>
        {divisions.map((division) => {
          const divisionTeams = getDivisionTeams(division._id);
          return (
            <Grid item xs={12} md={6} lg={4} key={division._id}>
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
                        {division.name}
                      </Typography>
                      <Chip
                        label={`Tier ${division.tier || 1}`}
                        size="small"
                        color="primary"
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>
                    <Box>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleOpenDialog(division)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => handleDelete(division._id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  {/* Season Info */}
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Season: {division.season?.name || 'N/A'}
                  </Typography>

                  <Divider sx={{ my: 2 }} />

                  {/* Stats */}
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h5" fontWeight={600} color="primary.main">
                          {divisionTeams.length}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Teams
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h5" fontWeight={600} color="secondary.main">
                          {division.maxTeams || 20}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Max Teams
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Progress Bar */}
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption">Capacity</Typography>
                      <Typography variant="caption" fontWeight={600}>
                        {Math.round((divisionTeams.length / (division.maxTeams || 20)) * 100)}%
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        height: 8,
                        borderRadius: 1,
                        bgcolor: 'grey.200',
                        overflow: 'hidden'
                      }}
                    >
                      <Box
                        sx={{
                          height: '100%',
                          width: `${(divisionTeams.length / (division.maxTeams || 20)) * 100}%`,
                          bgcolor: 'primary.main',
                          transition: 'width 0.3s ease'
                        }}
                      />
                    </Box>
                  </Box>

                  {/* Actions */}
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<TeamsIcon />}
                    onClick={() => handleOpenTeamsDialog(division)}
                    fullWidth
                  >
                    Manage Teams ({divisionTeams.length})
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {divisions.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
          <TrophyIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Divisions Yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Create divisions to organize teams within seasons
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            Create Division
          </Button>
        </Paper>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingDivision ? 'Edit Division' : 'Create New Division'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Division Name"
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Premier Division"
            />

            <Autocomplete
              options={seasons}
              getOptionLabel={(option) => option.name}
              value={seasons.find(s => s._id === formData.season) || null}
              onChange={(e, newValue) => setFormData({ ...formData, season: newValue?._id || '' })}
              renderInput={(params) => <TextField {...params} label="Season" />}
            />

            <TextField
              label="Tier"
              type="number"
              fullWidth
              value={formData.tier}
              onChange={(e) => setFormData({ ...formData, tier: parseInt(e.target.value) })}
              inputProps={{ min: 1, max: 5 }}
            />

            <TextField
              label="Maximum Teams"
              type="number"
              fullWidth
              value={formData.maxTeams}
              onChange={(e) => setFormData({ ...formData, maxTeams: parseInt(e.target.value) })}
            />

            <TextField
              label="Minimum Teams"
              type="number"
              fullWidth
              value={formData.minTeams}
              onChange={(e) => setFormData({ ...formData, minTeams: parseInt(e.target.value) })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingDivision ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Teams Dialog */}
      <Dialog open={openTeamsDialog} onClose={() => setOpenTeamsDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Manage Teams - {selectedDivision?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Autocomplete
              multiple
              options={teams}
              getOptionLabel={(option) => option.name}
              value={selectedTeams}
              onChange={(e, newValue) => setSelectedTeams(newValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Teams"
                  placeholder="Search teams..."
                />
              )}
              renderOption={(props, option) => (
                <li {...props}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TeamsIcon fontSize="small" />
                    <Typography>{option.name}</Typography>
                  </Box>
                </li>
              )}
            />

            {selectedTeams.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Selected Teams ({selectedTeams.length})
                </Typography>
                <List dense>
                  {selectedTeams.map((team) => (
                    <ListItem key={team._id}>
                      <ListItemText primary={team.name} secondary={team.shortName} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTeamsDialog(false)}>Cancel</Button>
          <Button onClick={handleAssignTeams} variant="contained">
            Assign Teams
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeagueDivisionManagement;
