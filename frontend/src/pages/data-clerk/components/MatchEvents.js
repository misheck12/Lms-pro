import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  SportsSoccer as GoalIcon,
  Style as CardIcon,
  SwapHoriz as SubIcon,
  LocalHospital as InjuryIcon
} from '@mui/icons-material';
import axios from 'axios';
import { format } from 'date-fns';

const MatchEvents = ({ fixture, lineups, onUpdate }) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [homeTeamPlayers, setHomeTeamPlayers] = useState([]);
  const [awayTeamPlayers, setAwayTeamPlayers] = useState([]);
  const [newEvent, setNewEvent] = useState({
    type: 'goal',
    team: '',
    player: '',
    minute: '',
    addedTime: 0,
    additionalInfo: '',
    playerOut: '',
    assistedBy: ''
  });

  useEffect(() => {
    fetchTeamPlayers();
  }, [fixture]);

  const fetchTeamPlayers = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const [homeResponse, awayResponse] = await Promise.all([
        axios.get(`/api/data-clerk/teams/${fixture.homeTeam._id}/players`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`/api/data-clerk/teams/${fixture.awayTeam._id}/players`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setHomeTeamPlayers(homeResponse.data.data.players || []);
      setAwayTeamPlayers(awayResponse.data.data.players || []);
    } catch (err) {
      console.error('Failed to fetch players:', err);
    }
  };

  const handleAddEvent = async () => {
    try {
      if (!newEvent.team || !newEvent.player || !newEvent.minute) {
        setError('Please fill in all required fields');
        return;
      }

      const token = localStorage.getItem('token');
      await axios.post(
        `/api/data-clerk/matches/${fixture._id}/events`,
        newEvent,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Event added successfully');
      setOpenDialog(false);
      setNewEvent({
        type: 'goal',
        team: '',
        player: '',
        minute: '',
        addedTime: 0,
        additionalInfo: '',
        playerOut: '',
        assistedBy: ''
      });
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add event');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `/api/data-clerk/matches/${fixture._id}/events/${eventId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('Event deleted successfully');
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete event');
    }
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'goal':
      case 'penalty_goal':
      case 'own_goal':
        return <GoalIcon fontSize="small" />;
      case 'yellow_card':
      case 'red_card':
        return <CardIcon fontSize="small" />;
      case 'substitution':
        return <SubIcon fontSize="small" />;
      case 'injury':
        return <InjuryIcon fontSize="small" />;
      default:
        return null;
    }
  };

  const getEventColor = (type) => {
    if (type.includes('goal')) return 'success';
    if (type === 'yellow_card') return 'warning';
    if (type === 'red_card') return 'error';
    if (type === 'substitution') return 'info';
    if (type === 'injury') return 'error';
    return 'default';
  };

  const getTeamPlayers = () => {
    if (!newEvent.team) return [];
    return newEvent.team === fixture.homeTeam._id.toString()
      ? homeTeamPlayers
      : awayTeamPlayers;
  };

  const sortedEvents = [...(fixture.events || [])].sort((a, b) => {
    const timeA = a.minute + (a.addedTime || 0) / 100;
    const timeB = b.minute + (b.addedTime || 0) / 100;
    return timeA - timeB;
  });

  return (
    <Box>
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

      {/* Quick Actions */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Quick Actions
        </Typography>
        <Grid container spacing={1}>
          <Grid item>
            <Button
              variant="outlined"
              startIcon={<GoalIcon />}
              onClick={() => {
                setNewEvent({ ...newEvent, type: 'goal' });
                setOpenDialog(true);
              }}
            >
              Goal
            </Button>
          </Grid>
          <Grid item>
            <Button
              variant="outlined"
              startIcon={<CardIcon />}
              color="warning"
              onClick={() => {
                setNewEvent({ ...newEvent, type: 'yellow_card' });
                setOpenDialog(true);
              }}
            >
              Yellow Card
            </Button>
          </Grid>
          <Grid item>
            <Button
              variant="outlined"
              startIcon={<CardIcon />}
              color="error"
              onClick={() => {
                setNewEvent({ ...newEvent, type: 'red_card' });
                setOpenDialog(true);
              }}
            >
              Red Card
            </Button>
          </Grid>
          <Grid item>
            <Button
              variant="outlined"
              startIcon={<SubIcon />}
              onClick={() => {
                setNewEvent({ ...newEvent, type: 'substitution' });
                setOpenDialog(true);
              }}
            >
              Substitution
            </Button>
          </Grid>
          <Grid item>
            <Button
              variant="outlined"
              startIcon={<InjuryIcon />}
              onClick={() => {
                setNewEvent({ ...newEvent, type: 'injury' });
                setOpenDialog(true);
              }}
            >
              Injury
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Events Timeline */}
      <Typography variant="h6" fontWeight={600} gutterBottom>
        Match Events Timeline
      </Typography>

      {sortedEvents.length === 0 ? (
        <Alert severity="info">No events recorded yet</Alert>
      ) : (
        <List>
          {sortedEvents.map((event, index) => (
            <Card key={event._id || index} variant="outlined" sx={{ mb: 1 }}>
              <ListItem
                secondaryAction={
                  <IconButton
                    edge="end"
                    onClick={() => handleDeleteEvent(event._id)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                }
              >
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 2 }}>
                  <Chip
                    icon={getEventIcon(event.type)}
                    label={`${event.minute}'${event.addedTime ? `+${event.addedTime}` : ''}`}
                    color={getEventColor(event.type)}
                    size="small"
                  />
                  <ListItemText
                    primary={
                      <Typography variant="body1" fontWeight={600}>
                        {event.type.replace('_', ' ').toUpperCase()}
                      </Typography>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2">
                          Player: {event.player?.name || 'Unknown'}
                        </Typography>
                        {event.assistedBy && (
                          <Typography variant="caption">
                            Assist: {event.assistedBy.name}
                          </Typography>
                        )}
                        {event.playerOut && (
                          <Typography variant="caption">
                            Out: {event.playerOut.name}
                          </Typography>
                        )}
                        {event.additionalInfo && (
                          <Typography variant="caption" color="text.secondary">
                            {event.additionalInfo}
                          </Typography>
                        )}
                      </Box>
                    }
                  />
                </Box>
              </ListItem>
            </Card>
          ))}
        </List>
      )}

      {/* Add Event Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Match Event</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Event Type</InputLabel>
              <Select
                value={newEvent.type}
                onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                label="Event Type"
              >
                <MenuItem value="goal">Goal</MenuItem>
                <MenuItem value="penalty_goal">Penalty Goal</MenuItem>
                <MenuItem value="own_goal">Own Goal</MenuItem>
                <MenuItem value="penalty_miss">Penalty Miss</MenuItem>
                <MenuItem value="yellow_card">Yellow Card</MenuItem>
                <MenuItem value="red_card">Red Card</MenuItem>
                <MenuItem value="substitution">Substitution</MenuItem>
                <MenuItem value="injury">Injury</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Team</InputLabel>
              <Select
                value={newEvent.team}
                onChange={(e) => setNewEvent({ ...newEvent, team: e.target.value, player: '' })}
                label="Team"
              >
                <MenuItem value={fixture.homeTeam._id}>{fixture.homeTeam.name}</MenuItem>
                <MenuItem value={fixture.awayTeam._id}>{fixture.awayTeam.name}</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth disabled={!newEvent.team}>
              <InputLabel>Player</InputLabel>
              <Select
                value={newEvent.player}
                onChange={(e) => setNewEvent({ ...newEvent, player: e.target.value })}
                label="Player"
              >
                {getTeamPlayers().map((player) => (
                  <MenuItem key={player._id} value={player._id}>
                    {player.name} - {player.position}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Grid container spacing={2}>
              <Grid item xs={8}>
                <TextField
                  fullWidth
                  label="Minute"
                  type="number"
                  value={newEvent.minute}
                  onChange={(e) => setNewEvent({ ...newEvent, minute: e.target.value })}
                  inputProps={{ min: 0, max: 120 }}
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  fullWidth
                  label="Added Time"
                  type="number"
                  value={newEvent.addedTime}
                  onChange={(e) => setNewEvent({ ...newEvent, addedTime: e.target.value })}
                  inputProps={{ min: 0, max: 15 }}
                />
              </Grid>
            </Grid>

            {newEvent.type === 'substitution' && (
              <FormControl fullWidth disabled={!newEvent.team}>
                <InputLabel>Player Out</InputLabel>
                <Select
                  value={newEvent.playerOut}
                  onChange={(e) => setNewEvent({ ...newEvent, playerOut: e.target.value })}
                  label="Player Out"
                >
                  {getTeamPlayers().map((player) => (
                    <MenuItem key={player._id} value={player._id}>
                      {player.name} - {player.position}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {['goal', 'penalty_goal'].includes(newEvent.type) && (
              <FormControl fullWidth disabled={!newEvent.team}>
                <InputLabel>Assisted By (Optional)</InputLabel>
                <Select
                  value={newEvent.assistedBy}
                  onChange={(e) => setNewEvent({ ...newEvent, assistedBy: e.target.value })}
                  label="Assisted By (Optional)"
                >
                  <MenuItem value="">None</MenuItem>
                  {getTeamPlayers().map((player) => (
                    <MenuItem key={player._id} value={player._id}>
                      {player.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <TextField
              fullWidth
              label="Additional Info (Optional)"
              multiline
              rows={2}
              value={newEvent.additionalInfo}
              onChange={(e) => setNewEvent({ ...newEvent, additionalInfo: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAddEvent} variant="contained">
            Add Event
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MatchEvents;
