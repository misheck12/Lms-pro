import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Alert,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Checkbox,
  ListItemText,
  OutlinedInput
} from '@mui/material';
import {
  Send as SendIcon
} from '@mui/icons-material';
import axios from 'axios';

const TeamCommunications = ({ leagueId }) => {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sending, setSending] = useState(false);
  const [teams, setTeams] = useState([]);
  const [formData, setFormData] = useState({
    recipients: 'all',
    teamIds: [],
    subject: '',
    message: '',
    priority: 'normal'
  });

  useEffect(() => {
    fetchTeams();
  }, [leagueId]);

  const fetchTeams = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/teams?league=${leagueId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeams(response.data.data);
    } catch (err) {
      console.error('Failed to fetch teams:', err);
    }
  };

  const handleSend = async () => {
    if (!formData.subject || !formData.message) {
      setError('Please provide subject and message');
      return;
    }

    try {
      setSending(true);
      const token = localStorage.getItem('token');
      await axios.post(
        `/api/league-manager/${leagueId}/communications`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Communication sent successfully');
      setFormData({
        recipients: 'all',
        teamIds: [],
        subject: '',
        message: '',
        priority: 'normal'
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send communication');
    } finally {
      setSending(false);
    }
  };

  return (
    <Box>
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Send Communication
          </Typography>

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

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Recipients</InputLabel>
                <Select
                  value={formData.recipients}
                  onChange={(e) => setFormData({ ...formData, recipients: e.target.value })}
                  label="Recipients"
                >
                  <MenuItem value="all">All Teams</MenuItem>
                  <MenuItem value="teams">Specific Teams</MenuItem>
                  <MenuItem value="referees">All Referees</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {formData.recipients === 'teams' && (
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Select Teams</InputLabel>
                  <Select
                    multiple
                    value={formData.teamIds}
                    onChange={(e) => setFormData({ ...formData, teamIds: e.target.value })}
                    input={<OutlinedInput label="Select Teams" />}
                    renderValue={(selected) =>
                      teams
                        .filter(t => selected.includes(t._id))
                        .map(t => t.name)
                        .join(', ')
                    }
                  >
                    {teams.map((team) => (
                      <MenuItem key={team._id} value={team._id}>
                        <Checkbox checked={formData.teamIds.indexOf(team._id) > -1} />
                        <ListItemText primary={team.name} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  label="Priority"
                >
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="normal">Normal</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="urgent">Urgent</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Message"
                multiline
                rows={6}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="contained"
                size="large"
                startIcon={<SendIcon />}
                onClick={handleSend}
                disabled={sending || !formData.subject || !formData.message}
              >
                {sending ? 'Sending...' : 'Send Communication'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default TeamCommunications;
