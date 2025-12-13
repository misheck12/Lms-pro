import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Chip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  FitnessCenter as TrainingIcon
} from '@mui/icons-material';
import axios from 'axios';

const TrainingSchedule = ({ teamId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [schedule, setSchedule] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [formData, setFormData] = useState({
    day: 'Monday',
    startTime: '',
    endTime: '',
    location: '',
    type: 'training',
    notes: ''
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    fetchSchedule();
  }, [teamId]);

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/team-manager/${teamId}/training`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSchedule(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch training schedule');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (index = null) => {
    if (index !== null) {
      setEditIndex(index);
      setFormData(schedule[index]);
    } else {
      setEditIndex(null);
      setFormData({
        day: 'Monday',
        startTime: '',
        endTime: '',
        location: '',
        type: 'training',
        notes: ''
      });
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      const newSchedule = [...schedule];
      if (editIndex !== null) {
        newSchedule[editIndex] = formData;
      } else {
        newSchedule.push(formData);
      }

      // Sort by day
      newSchedule.sort((a, b) => days.indexOf(a.day) - days.indexOf(b.day));

      const token = localStorage.getItem('token');
      await axios.put(
        `/api/team-manager/${teamId}/training`,
        { schedule: newSchedule },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Training schedule updated successfully');
      setDialogOpen(false);
      fetchSchedule();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update schedule');
    }
  };

  const handleDelete = async (index) => {
    try {
      const newSchedule = schedule.filter((_, i) => i !== index);
      const token = localStorage.getItem('token');
      await axios.put(
        `/api/team-manager/${teamId}/training`,
        { schedule: newSchedule },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Training session removed successfully');
      fetchSchedule();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to remove session');
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'training': return 'primary';
      case 'match': return 'error';
      case 'recovery': return 'success';
      case 'tactical': return 'info';
      case 'fitness': return 'warning';
      default: return 'default';
    }
  };

  const groupByDay = () => {
    const grouped = {};
    days.forEach(day => {
      grouped[day] = schedule.filter(s => s.day === day);
    });
    return grouped;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  const scheduleByDay = groupByDay();

  return (
    <Box>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={600}>
              Training Schedule
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
            >
              Add Session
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

          <Grid container spacing={2}>
            {days.map((day) => (
              <Grid item xs={12} key={day}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      {day}
                    </Typography>
                    {scheduleByDay[day].length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        No sessions scheduled
                      </Typography>
                    ) : (
                      <List dense>
                        {scheduleByDay[day].map((session, index) => {
                          const globalIndex = schedule.findIndex(s => s === session);
                          return (
                            <ListItem
                              key={index}
                              secondaryAction={
                                <Box>
                                  <IconButton
                                    edge="end"
                                    size="small"
                                    onClick={() => handleOpenDialog(globalIndex)}
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    edge="end"
                                    size="small"
                                    onClick={() => handleDelete(globalIndex)}
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </Box>
                              }
                            >
                              <TrainingIcon sx={{ mr: 2 }} color="action" />
                              <ListItemText
                                primary={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="body2" fontWeight={600}>
                                      {session.startTime} - {session.endTime}
                                    </Typography>
                                    <Chip
                                      label={session.type}
                                      size="small"
                                      color={getTypeColor(session.type)}
                                    />
                                  </Box>
                                }
                                secondary={
                                  <Box>
                                    {session.location && (
                                      <Typography variant="caption" display="block">
                                        📍 {session.location}
                                      </Typography>
                                    )}
                                    {session.notes && (
                                      <Typography variant="caption" display="block">
                                        📝 {session.notes}
                                      </Typography>
                                    )}
                                  </Box>
                                }
                              />
                            </ListItem>
                          );
                        })}
                      </List>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editIndex !== null ? 'Edit Session' : 'Add Training Session'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Day</InputLabel>
                <Select
                  value={formData.day}
                  onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                  label="Day"
                >
                  {days.map((day) => (
                    <MenuItem key={day} value={day}>
                      {day}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Start Time"
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="End Time"
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., Training Ground A"
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  label="Type"
                >
                  <MenuItem value="training">Training</MenuItem>
                  <MenuItem value="match">Match</MenuItem>
                  <MenuItem value="recovery">Recovery</MenuItem>
                  <MenuItem value="tactical">Tactical</MenuItem>
                  <MenuItem value="fitness">Fitness</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                multiline
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes or focus areas"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={!formData.startTime || !formData.endTime}
          >
            {editIndex !== null ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TrainingSchedule;
