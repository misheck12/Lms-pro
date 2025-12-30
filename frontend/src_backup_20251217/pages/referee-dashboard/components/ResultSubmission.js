import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  TextField,
  Button,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Divider,
  IconButton
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import axios from 'axios';

const ResultSubmission = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fixtures, setFixtures] = useState([]);
  const [selectedFixture, setSelectedFixture] = useState('');
  const [formData, setFormData] = useState({
    homeScore: 0,
    awayScore: 0,
    halfTimeHomeScore: 0,
    halfTimeAwayScore: 0,
    notes: ''
  });
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchCompletedFixtures();
  }, []);

  const fetchCompletedFixtures = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/referee-dashboard/calendar', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Filter for scheduled fixtures that need results
      const scheduled = response.data.data.filter(f => f.status === 'scheduled' && new Date(f.scheduledDate) < new Date());
      setFixtures(scheduled);
    } catch (err) {
      setError('Failed to fetch fixtures');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('Score') ? parseInt(value) || 0 : value
    }));
  };

  const handleAddEvent = () => {
    setEvents([...events, {
      type: 'goal',
      team: '',
      minute: 0,
      additionalInfo: ''
    }]);
  };

  const handleEventChange = (index, field, value) => {
    const newEvents = [...events];
    newEvents[index][field] = value;
    setEvents(newEvents);
  };

  const handleRemoveEvent = (index) => {
    setEvents(events.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFixture) {
      setError('Please select a fixture');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      
      await axios.post(
        `/api/referee-dashboard/fixtures/${selectedFixture}/result`,
        {
          ...formData,
          events: events.filter(e => e.team && e.minute)
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setSuccess('Match result submitted successfully');
      setFormData({
        homeScore: 0,
        awayScore: 0,
        halfTimeHomeScore: 0,
        halfTimeAwayScore: 0,
        notes: ''
      });
      setEvents([]);
      setSelectedFixture('');
      fetchCompletedFixtures();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit result');
    } finally {
      setLoading(false);
    }
  };

  const selectedFixtureData = fixtures.find(f => f._id === selectedFixture);

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Submit Match Result
          </Typography>

          <Box component="form" onSubmit={handleSubmit}>
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Select Fixture</InputLabel>
              <Select
                value={selectedFixture}
                onChange={(e) => setSelectedFixture(e.target.value)}
                label="Select Fixture"
              >
                {fixtures.map((fixture) => (
                  <MenuItem key={fixture._id} value={fixture._id}>
                    {fixture.homeTeam?.name} vs {fixture.awayTeam?.name} - {new Date(fixture.scheduledDate).toLocaleDateString()}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {selectedFixtureData && (
              <>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Match Details
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {selectedFixtureData.homeTeam?.name} vs {selectedFixtureData.awayTeam?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {new Date(selectedFixtureData.scheduledDate).toLocaleString()}
                </Typography>

                <Divider sx={{ my: 3 }} />

                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Final Score
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label={`${selectedFixtureData.homeTeam?.name} Score`}
                      name="homeScore"
                      type="number"
                      value={formData.homeScore}
                      onChange={handleInputChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label={`${selectedFixtureData.awayTeam?.name} Score`}
                      name="awayScore"
                      type="number"
                      value={formData.awayScore}
                      onChange={handleInputChange}
                      required
                    />
                  </Grid>
                </Grid>

                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  Half-Time Score
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Home HT Score"
                      name="halfTimeHomeScore"
                      type="number"
                      value={formData.halfTimeHomeScore}
                      onChange={handleInputChange}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Away HT Score"
                      name="halfTimeAwayScore"
                      type="number"
                      value={formData.halfTimeAwayScore}
                      onChange={handleInputChange}
                    />
                  </Grid>
                </Grid>

                <Divider sx={{ my: 3 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    Match Events (Optional)
                  </Typography>
                  <Button startIcon={<AddIcon />} onClick={handleAddEvent}>
                    Add Event
                  </Button>
                </Box>

                {events.map((event, index) => (
                  <Card key={index} variant="outlined" sx={{ mb: 2, p: 2 }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} sm={3}>
                        <FormControl fullWidth size="small">
                          <InputLabel>Event Type</InputLabel>
                          <Select
                            value={event.type}
                            onChange={(e) => handleEventChange(index, 'type', e.target.value)}
                            label="Event Type"
                          >
                            <MenuItem value="goal">Goal</MenuItem>
                            <MenuItem value="yellow_card">Yellow Card</MenuItem>
                            <MenuItem value="red_card">Red Card</MenuItem>
                            <MenuItem value="penalty_goal">Penalty Goal</MenuItem>
                            <MenuItem value="penalty_miss">Penalty Miss</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <FormControl fullWidth size="small">
                          <InputLabel>Team</InputLabel>
                          <Select
                            value={event.team}
                            onChange={(e) => handleEventChange(index, 'team', e.target.value)}
                            label="Team"
                          >
                            <MenuItem value={selectedFixtureData.homeTeam?._id}>
                              {selectedFixtureData.homeTeam?.name}
                            </MenuItem>
                            <MenuItem value={selectedFixtureData.awayTeam?._id}>
                              {selectedFixtureData.awayTeam?.name}
                            </MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} sm={2}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Minute"
                          type="number"
                          value={event.minute}
                          onChange={(e) => handleEventChange(index, 'minute', parseInt(e.target.value))}
                        />
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Notes"
                          value={event.additionalInfo}
                          onChange={(e) => handleEventChange(index, 'additionalInfo', e.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} sm={1}>
                        <IconButton onClick={() => handleRemoveEvent(index)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      </Grid>
                    </Grid>
                  </Card>
                ))}

                <TextField
                  fullWidth
                  label="Match Notes"
                  name="notes"
                  multiline
                  rows={4}
                  value={formData.notes}
                  onChange={handleInputChange}
                  sx={{ mb: 3 }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : 'Submit Result'}
                </Button>
              </>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ResultSubmission;
