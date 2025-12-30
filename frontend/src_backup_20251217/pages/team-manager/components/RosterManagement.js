import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import axios from 'axios';

const RosterManagement = ({ teamId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [roster, setRoster] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    jerseyNumber: '',
    position: 'Forward',
    detailedPosition: 'ST',
    dateOfBirth: '',
    nationality: '',
    status: 'active'
  });

  useEffect(() => {
    fetchRoster();
  }, [teamId]);

  const fetchRoster = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/team-manager/${teamId}/roster`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRoster(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch roster');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (player = null) => {
    if (player) {
      setEditMode(true);
      setSelectedPlayer(player);
      setFormData({
        firstName: player.firstName,
        lastName: player.lastName,
        jerseyNumber: player.jerseyNumber,
        position: player.position,
        detailedPosition: player.detailedPosition || '',
        dateOfBirth: player.dateOfBirth ? new Date(player.dateOfBirth).toISOString().split('T')[0] : '',
        nationality: player.nationality || '',
        status: player.status
      });
    } else {
      setEditMode(false);
      setSelectedPlayer(null);
      setFormData({
        firstName: '',
        lastName: '',
        jerseyNumber: '',
        position: 'Forward',
        detailedPosition: 'ST',
        dateOfBirth: '',
        nationality: '',
        status: 'active'
      });
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      if (editMode) {
        await axios.put(
          `/api/team-manager/${teamId}/roster/${selectedPlayer._id}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setSuccess('Player updated successfully');
      } else {
        await axios.post(
          `/api/team-manager/${teamId}/roster`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setSuccess('Player added successfully');
      }
      setDialogOpen(false);
      fetchRoster();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save player');
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `/api/team-manager/${teamId}/roster/${selectedPlayer._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('Player removed successfully');
      setDeleteDialogOpen(false);
      fetchRoster();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to remove player');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'injured': return 'error';
      case 'suspended': return 'warning';
      case 'inactive': return 'default';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={600}>
              Team Roster
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
            >
              Add Player
            </Button>
          </Box>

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

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Jersey</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Position</TableCell>
                  <TableCell>Nationality</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="center">Apps</TableCell>
                  <TableCell align="center">Goals</TableCell>
                  <TableCell align="center">Assists</TableCell>
                  <TableCell align="center">Cards</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {roster.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No players in roster
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  roster.map((player) => (
                    <TableRow key={player._id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          #{player.jerseyNumber}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {player.firstName} {player.lastName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {player.detailedPosition || player.position}
                      </TableCell>
                      <TableCell>{player.nationality || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          label={player.status}
                          size="small"
                          color={getStatusColor(player.status)}
                        />
                      </TableCell>
                      <TableCell align="center">
                        {player.statistics?.appearances || 0}
                      </TableCell>
                      <TableCell align="center">
                        {player.statistics?.goals || 0}
                      </TableCell>
                      <TableCell align="center">
                        {player.statistics?.assists || 0}
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                          {player.statistics?.yellowCards > 0 && (
                            <Chip label={player.statistics.yellowCards} size="small" sx={{ bgcolor: 'warning.main', color: 'white', minWidth: 24 }} />
                          )}
                          {player.statistics?.redCards > 0 && (
                            <Chip label={player.statistics.redCards} size="small" color="error" sx={{ minWidth: 24 }} />
                          )}
                          {!player.statistics?.yellowCards && !player.statistics?.redCards && '-'}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDialog(player)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Remove">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedPlayer(player);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editMode ? 'Edit Player' : 'Add Player'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="First Name"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Last Name"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Jersey Number"
                type="number"
                value={formData.jerseyNumber}
                onChange={(e) => setFormData({ ...formData, jerseyNumber: parseInt(e.target.value) })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Position</InputLabel>
                <Select
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  label="Position"
                >
                  <MenuItem value="Goalkeeper">Goalkeeper</MenuItem>
                  <MenuItem value="Defender">Defender</MenuItem>
                  <MenuItem value="Midfielder">Midfielder</MenuItem>
                  <MenuItem value="Forward">Forward</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Detailed Position</InputLabel>
                <Select
                  value={formData.detailedPosition}
                  onChange={(e) => setFormData({ ...formData, detailedPosition: e.target.value })}
                  label="Detailed Position"
                >
                  <MenuItem value="GK">GK - Goalkeeper</MenuItem>
                  <MenuItem value="CB">CB - Center Back</MenuItem>
                  <MenuItem value="LB">LB - Left Back</MenuItem>
                  <MenuItem value="RB">RB - Right Back</MenuItem>
                  <MenuItem value="LWB">LWB - Left Wing Back</MenuItem>
                  <MenuItem value="RWB">RWB - Right Wing Back</MenuItem>
                  <MenuItem value="CDM">CDM - Defensive Midfielder</MenuItem>
                  <MenuItem value="CM">CM - Central Midfielder</MenuItem>
                  <MenuItem value="CAM">CAM - Attacking Midfielder</MenuItem>
                  <MenuItem value="LM">LM - Left Midfielder</MenuItem>
                  <MenuItem value="RM">RM - Right Midfielder</MenuItem>
                  <MenuItem value="LW">LW - Left Winger</MenuItem>
                  <MenuItem value="RW">RW - Right Winger</MenuItem>
                  <MenuItem value="ST">ST - Striker</MenuItem>
                  <MenuItem value="CF">CF - Center Forward</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  label="Status"
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="injured">Injured</MenuItem>
                  <MenuItem value="suspended">Suspended</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Date of Birth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nationality"
                value={formData.nationality}
                onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={!formData.firstName || !formData.lastName || !formData.jerseyNumber}
          >
            {editMode ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Remove Player</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to remove {selectedPlayer?.firstName} {selectedPlayer?.lastName} from the roster?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RosterManagement;
