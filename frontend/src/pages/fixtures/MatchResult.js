import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Tabs,
  Tab,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  Paper
} from '@mui/material';
import {
  Save as SaveIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  CheckCircle as VerifyIcon,
  ArrowBack as BackIcon,
  SportsSoccer as GoalIcon,
  Style as CardIcon,
  SwapHoriz as SubIcon
} from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import api from '../../services/api';

const MatchResult = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [fixture, setFixture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Result state
  const [result, setResult] = useState({
    homeScore: 0,
    awayScore: 0,
    halfTimeHomeScore: 0,
    halfTimeAwayScore: 0
  });
  
  // Statistics state
  const [statistics, setStatistics] = useState({
    homeTeam: {
      possession: 50,
      shots: 0,
      shotsOnTarget: 0,
      corners: 0,
      fouls: 0,
      offsides: 0,
      passes: 0,
      passAccuracy: 0,
      tackles: 0,
      saves: 0
    },
    awayTeam: {
      possession: 50,
      shots: 0,
      shotsOnTarget: 0,
      corners: 0,
      fouls: 0,
      offsides: 0,
      passes: 0,
      passAccuracy: 0,
      tackles: 0,
      saves: 0
    }
  });
  
  // Event dialog state
  const [eventDialog, setEventDialog] = useState(false);
  const [newEvent, setNewEvent] = useState({
    type: 'goal',
    team: '',
    player: '',
    minute: 0,
    addedTime: 0,
    additionalInfo: ''
  });
  
  const [teams, setTeams] = useState({ home: null, away: null });
  const [players, setPlayers] = useState({ home: [], away: [] });

  useEffect(() => {
    fetchFixture();
  }, [id]);

  const fetchFixture = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/fixtures/${id}`);
      const fixtureData = response.data.data;
      setFixture(fixtureData);
      
      // Set result if exists
      if (fixtureData.result) {
        setResult(fixtureData.result);
      }
      
      // Set statistics if exists
      if (fixtureData.statistics) {
        setStatistics(fixtureData.statistics);
      }
      
      // Fetch teams and players
      await fetchTeamPlayers(fixtureData.homeTeam._id, fixtureData.awayTeam._id);
      
      setTeams({
        home: fixtureData.homeTeam,
        away: fixtureData.awayTeam
      });
    } catch (err) {
      setError('Failed to load fixture');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamPlayers = async (homeTeamId, awayTeamId) => {
    try {
      const [homeResponse, awayResponse] = await Promise.all([
        api.get(`/teams/${homeTeamId}`),
        api.get(`/teams/${awayTeamId}`)
      ]);
      
      setPlayers({
        home: homeResponse.data.data.players || [],
        away: awayResponse.data.data.players || []
      });
    } catch (err) {
      console.error('Failed to fetch players');
    }
  };

  const handleSaveResult = async () => {
    try {
      setError('');
      await api.post(`/fixtures/${id}/result`, result);
      setSuccess('Result saved successfully');
      fetchFixture();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save result');
    }
  };

  const handleSaveStatistics = async () => {
    try {
      setError('');
      await api.put(`/fixtures/${id}/statistics`, statistics);
      setSuccess('Statistics saved successfully');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save statistics');
    }
  };

  const handleAddEvent = async () => {
    try {
      setError('');
      await api.post(`/fixtures/${id}/events`, newEvent);
      setSuccess('Event added successfully');
      setEventDialog(false);
      resetEventForm();
      fetchFixture();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add event');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    
    try {
      setError('');
      await api.delete(`/fixtures/${id}/events/${eventId}`);
      setSuccess('Event deleted successfully');
      fetchFixture();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete event');
    }
  };

  const handleVerifyResult = async () => {
    if (!window.confirm('Are you sure you want to verify this result? It cannot be modified after verification.')) return;
    
    try {
      setError('');
      await api.put(`/fixtures/${id}/verify`);
      setSuccess('Result verified successfully');
      fetchFixture();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to verify result');
    }
  };

  const resetEventForm = () => {
    setNewEvent({
      type: 'goal',
      team: '',
      player: '',
      minute: 0,
      addedTime: 0,
      additionalInfo: ''
    });
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'goal':
      case 'penalty_goal':
      case 'own_goal':
        return <GoalIcon />;
      case 'yellow_card':
      case 'red_card':
        return <CardIcon />;
      case 'substitution':
        return <SubIcon />;
      default:
        return null;
    }
  };

  const getEventColor = (type) => {
    if (type.includes('goal')) return 'success';
    if (type.includes('card')) return type === 'red_card' ? 'error' : 'warning';
    return 'default';
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (!fixture) return <Typography>Fixture not found</Typography>;

  const isVerified = fixture.isVerified;
  const canEdit = !isVerified;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/fixtures')} sx={{ mr: 2 }}>
          <BackIcon />
        </IconButton>
        <Typography variant="h4" sx={{ flex: 1 }}>
          Match Result
        </Typography>
        {isVerified && (
          <Chip
            icon={<VerifyIcon />}
            label="Verified"
            color="success"
            sx={{ mr: 2 }}
          />
        )}
        <PermissionGate permission="result:verify">
          {!isVerified && fixture.status === 'completed' && (
            <Button
              variant="contained"
              color="success"
              startIcon={<VerifyIcon />}
              onClick={handleVerifyResult}
            >
              Verify Result
            </Button>
          )}
        </PermissionGate>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {/* Match Header */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={5} sx={{ textAlign: 'right' }}>
              <Typography variant="h5">{teams.home?.name}</Typography>
            </Grid>
            <Grid item xs={2} sx={{ textAlign: 'center' }}>
              <Typography variant="h3">
                {result.homeScore} - {result.awayScore}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                HT: {result.halfTimeHomeScore} - {result.halfTimeAwayScore}
              </Typography>
            </Grid>
            <Grid item xs={5}>
              <Typography variant="h5">{teams.away?.name}</Typography>
            </Grid>
          </Grid>
          <Divider sx={{ my: 2 }} />
          <Typography variant="body2" color="text.secondary" align="center">
            {new Date(fixture.scheduledDate).toLocaleString()}
          </Typography>
          {fixture.venue && (
            <Typography variant="body2" color="text.secondary" align="center">
              {fixture.venue.name}
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Paper sx={{ mb: 2 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab label="Result" />
          <Tab label="Events" />
          <Tab label="Statistics" />
        </Tabs>
      </Paper>

      {/* Tab Content */}
      {activeTab === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Match Result
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>
                  {teams.home?.name}
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Full Time Score"
                      type="number"
                      value={result.homeScore}
                      onChange={(e) => setResult({ ...result, homeScore: parseInt(e.target.value) || 0 })}
                      disabled={!canEdit}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Half Time Score"
                      type="number"
                      value={result.halfTimeHomeScore}
                      onChange={(e) => setResult({ ...result, halfTimeHomeScore: parseInt(e.target.value) || 0 })}
                      disabled={!canEdit}
                    />
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>
                  {teams.away?.name}
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Full Time Score"
                      type="number"
                      value={result.awayScore}
                      onChange={(e) => setResult({ ...result, awayScore: parseInt(e.target.value) || 0 })}
                      disabled={!canEdit}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Half Time Score"
                      type="number"
                      value={result.halfTimeAwayScore}
                      onChange={(e) => setResult({ ...result, halfTimeAwayScore: parseInt(e.target.value) || 0 })}
                      disabled={!canEdit}
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
            {canEdit && (
              <Box sx={{ mt: 3, textAlign: 'right' }}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveResult}
                >
                  Save Result
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 1 && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Match Events</Typography>
              {canEdit && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setEventDialog(true)}
                >
                  Add Event
                </Button>
              )}
            </Box>
            <List>
              {fixture.events && fixture.events.length > 0 ? (
                fixture.events
                  .sort((a, b) => a.minute - b.minute)
                  .map((event) => (
                    <ListItem
                      key={event._id}
                      secondaryAction={
                        canEdit && (
                          <PermissionGate permission="event:delete">
                            <IconButton edge="end" onClick={() => handleDeleteEvent(event._id)}>
                              <DeleteIcon />
                            </IconButton>
                          </PermissionGate>
                        )
                      }
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <Chip
                          icon={getEventIcon(event.type)}
                          label={`${event.minute}'${event.addedTime ? `+${event.addedTime}` : ''}`}
                          color={getEventColor(event.type)}
                          size="small"
                          sx={{ mr: 2 }}
                        />
                        <ListItemText
                          primary={event.type.replace(/_/g, ' ').toUpperCase()}
                          secondary={`${event.team === fixture.homeTeam._id ? teams.home?.name : teams.away?.name} - ${event.additionalInfo || ''}`}
                        />
                      </Box>
                    </ListItem>
                  ))
              ) : (
                <Typography color="text.secondary" align="center">
                  No events recorded
                </Typography>
              )}
            </List>
          </CardContent>
        </Card>
      )}

      {activeTab === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Match Statistics
            </Typography>
            <Grid container spacing={3}>
              {/* Home Team Stats */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>
                  {teams.home?.name}
                </Typography>
                <Grid container spacing={2}>
                  {Object.keys(statistics.homeTeam).map((stat) => (
                    <Grid item xs={6} key={stat}>
                      <TextField
                        fullWidth
                        label={stat.replace(/([A-Z])/g, ' $1').trim()}
                        type="number"
                        value={statistics.homeTeam[stat]}
                        onChange={(e) => setStatistics({
                          ...statistics,
                          homeTeam: {
                            ...statistics.homeTeam,
                            [stat]: parseFloat(e.target.value) || 0
                          }
                        })}
                        disabled={!canEdit}
                        size="small"
                      />
                    </Grid>
                  ))}
                </Grid>
              </Grid>
              
              {/* Away Team Stats */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>
                  {teams.away?.name}
                </Typography>
                <Grid container spacing={2}>
                  {Object.keys(statistics.awayTeam).map((stat) => (
                    <Grid item xs={6} key={stat}>
                      <TextField
                        fullWidth
                        label={stat.replace(/([A-Z])/g, ' $1').trim()}
                        type="number"
                        value={statistics.awayTeam[stat]}
                        onChange={(e) => setStatistics({
                          ...statistics,
                          awayTeam: {
                            ...statistics.awayTeam,
                            [stat]: parseFloat(e.target.value) || 0
                          }
                        })}
                        disabled={!canEdit}
                        size="small"
                      />
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>
            {canEdit && (
              <Box sx={{ mt: 3, textAlign: 'right' }}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveStatistics}
                >
                  Save Statistics
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add Event Dialog */}
      <Dialog open={eventDialog} onClose={() => setEventDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Match Event</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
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
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Team</InputLabel>
                <Select
                  value={newEvent.team}
                  onChange={(e) => setNewEvent({ ...newEvent, team: e.target.value, player: '' })}
                  label="Team"
                >
                  <MenuItem value={fixture.homeTeam._id}>{teams.home?.name}</MenuItem>
                  <MenuItem value={fixture.awayTeam._id}>{teams.away?.name}</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Player</InputLabel>
                <Select
                  value={newEvent.player}
                  onChange={(e) => setNewEvent({ ...newEvent, player: e.target.value })}
                  label="Player"
                  disabled={!newEvent.team}
                >
                  {(newEvent.team === fixture.homeTeam._id ? players.home : players.away).map((player) => (
                    <MenuItem key={player._id} value={player._id}>
                      {player.firstName} {player.lastName} - #{player.jerseyNumber}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={8}>
              <TextField
                fullWidth
                label="Minute"
                type="number"
                value={newEvent.minute}
                onChange={(e) => setNewEvent({ ...newEvent, minute: parseInt(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Added Time"
                type="number"
                value={newEvent.addedTime}
                onChange={(e) => setNewEvent({ ...newEvent, addedTime: parseInt(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Additional Info"
                multiline
                rows={2}
                value={newEvent.additionalInfo}
                onChange={(e) => setNewEvent({ ...newEvent, additionalInfo: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEventDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAddEvent}
            disabled={!newEvent.team || !newEvent.player}
          >
            Add Event
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MatchResult;
