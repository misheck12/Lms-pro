import { useState } from 'react';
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
  Grid
} from '@mui/material';
import {
  Send as SendIcon
} from '@mui/icons-material';
import axios from 'axios';

const TeamCommunications = ({ teamId }) => {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sending, setSending] = useState(false);
  const [formData, setFormData] = useState({
    recipient: 'league',
    subject: '',
    message: '',
    priority: 'normal'
  });

  const handleSend = async () => {
    if (!formData.subject || !formData.message) {
      setError('Please provide subject and message');
      return;
    }

    try {
      setSending(true);
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `/api/team-manager/${teamId}/communications`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess(`Communication sent successfully to ${response.data.data.recipientCount} recipient(s)`);
      setFormData({
        recipient: 'league',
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
          <Typography variant="body2" color="text.secondary" paragraph>
            Send messages to league officials or match referees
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
                <InputLabel>Recipient</InputLabel>
                <Select
                  value={formData.recipient}
                  onChange={(e) => setFormData({ ...formData, recipient: e.target.value })}
                  label="Recipient"
                >
                  <MenuItem value="league">League Officials</MenuItem>
                  <MenuItem value="referee">Next Match Referee</MenuItem>
                </Select>
              </FormControl>
            </Grid>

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
                placeholder="e.g., Match Preparation Query"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Message"
                multiline
                rows={8}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
                placeholder="Enter your message here..."
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="contained"
                size="large"
                startIcon={<SendIcon />}
                onClick={handleSend}
                disabled={sending || !formData.subject || !formData.message}
                fullWidth
              >
                {sending ? 'Sending...' : 'Send Communication'}
              </Button>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
            <Typography variant="body2" fontWeight={600} gutterBottom>
              Communication Guidelines:
            </Typography>
            <Typography variant="body2" component="ul" sx={{ pl: 2, mb: 0 }}>
              <li>League Officials: Use for general inquiries, fixture concerns, or administrative matters</li>
              <li>Match Referee: Use for specific match-related questions or concerns</li>
              <li>Be professional and concise in your communications</li>
              <li>Use appropriate priority levels (urgent only for time-sensitive matters)</li>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default TeamCommunications;
