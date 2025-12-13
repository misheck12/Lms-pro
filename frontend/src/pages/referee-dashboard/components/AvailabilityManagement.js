import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  FormControlLabel,
  Checkbox,
  Button,
  TextField,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3';
import axios from 'axios';
import { format } from 'date-fns';

const AvailabilityManagement = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [weeklyAvailability, setWeeklyAvailability] = useState({
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: true,
    sunday: true
  });
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [newUnavailable, setNewUnavailable] = useState({
    startDate: null,
    endDate: null,
    reason: ''
  });

  useEffect(() => {
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/referee-dashboard/overview', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const profile = response.data.data.profile;
      if (profile.availability) {
        const { weeklyAvailability: weekly, unavailableDates: dates } = profile.availability;
        if (weekly) setWeeklyAvailability(weekly);
        if (dates) setUnavailableDates(dates);
      }
    } catch (err) {
      setError('Failed to fetch availability');
    } finally {
      setLoading(false);
    }
  };

  const handleWeeklyChange = (day) => {
    setWeeklyAvailability(prev => ({
      ...prev,
      [day]: !prev[day]
    }));
  };

  const handleAddUnavailable = () => {
    if (!newUnavailable.startDate || !newUnavailable.endDate) {
      setError('Please select start and end dates');
      return;
    }

    setUnavailableDates([...unavailableDates, { ...newUnavailable }]);
    setNewUnavailable({
      startDate: null,
      endDate: null,
      reason: ''
    });
  };

  const handleRemoveUnavailable = (index) => {
    setUnavailableDates(unavailableDates.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      const token = localStorage.getItem('token');
      
      await axios.put(
        '/api/referee-dashboard/availability',
        {
          weeklyAvailability,
          unavailableDates
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setSuccess('Availability updated successfully');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update availability');
    } finally {
      setSaving(false);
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

      <Grid container spacing={3}>
        {/* Weekly Availability */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Weekly Availability
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Select the days you are generally available to officiate matches
              </Typography>

              <Box>
                {Object.keys(weeklyAvailability).map((day) => (
                  <FormControlLabel
                    key={day}
                    control={
                      <Checkbox
                        checked={weeklyAvailability[day]}
                        onChange={() => handleWeeklyChange(day)}
                      />
                    }
                    label={day.charAt(0).toUpperCase() + day.slice(1)}
                    sx={{ display: 'block', mb: 1 }}
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Unavailable Dates */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Unavailable Dates
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Block out specific dates when you cannot officiate
              </Typography>

              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={12} sm={6}>
                    <DatePicker
                      label="Start Date"
                      value={newUnavailable.startDate}
                      onChange={(date) => setNewUnavailable({ ...newUnavailable, startDate: date })}
                      renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <DatePicker
                      label="End Date"
                      value={newUnavailable.endDate}
                      onChange={(date) => setNewUnavailable({ ...newUnavailable, endDate: date })}
                      renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Reason (optional)"
                      value={newUnavailable.reason}
                      onChange={(e) => setNewUnavailable({ ...newUnavailable, reason: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={handleAddUnavailable}
                    >
                      Add Unavailable Period
                    </Button>
                  </Grid>
                </Grid>
              </LocalizationProvider>

              <Divider sx={{ my: 2 }} />

              {unavailableDates.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No unavailable dates set
                </Typography>
              ) : (
                <List>
                  {unavailableDates.map((period, index) => (
                    <ListItem
                      key={index}
                      secondaryAction={
                        <IconButton edge="end" onClick={() => handleRemoveUnavailable(index)}>
                          <DeleteIcon />
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={`${format(new Date(period.startDate), 'PP')} - ${format(new Date(period.endDate), 'PP')}`}
                        secondary={period.reason || 'No reason provided'}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          size="large"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? <CircularProgress size={24} /> : 'Save Availability'}
        </Button>
      </Box>
    </Box>
  );
};

export default AvailabilityManagement;
