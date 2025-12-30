import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  FormControlLabel,
  Switch,
  Alert,
  Divider,
  Stack,
  InputAdornment
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  ArrowBack as ArrowBackIcon,
  Info as InfoIcon,
  ContactPhone as ContactIcon,
  Settings as SettingsIcon,
  EmojiEvents as TrophyIcon
} from '@mui/icons-material';
import api from '../../services/api';

const LeagueForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    country: '',
    region: '',
    contactEmail: '',
    contactPhone: '',
    website: '',
    isActive: true,
    settings: {
      pointsForWin: 3,
      pointsForDraw: 1,
      pointsForLoss: 0,
      maxTeamsPerDivision: 20,
      minPlayersPerTeam: 11,
      maxPlayersPerTeam: 25,
      maxSubstitutions: 5,
      matchDuration: 90
    }
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      fetchLeague();
    }
  }, [id]);

  const fetchLeague = async () => {
    try {
      const response = await api.get(`/leagues/${id}`);
      setFormData(response.data.data);
    } catch (err) {
      setError('Failed to fetch league');
    }
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSettingsChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      settings: {
        ...formData.settings,
        [name]: Number(value)
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isEdit) {
        await api.put(`/leagues/${id}`, formData);
      } else {
        await api.post('/leagues', formData);
      }
      navigate('/leagues');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save league');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      {/* Header */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 3, 
          background: 'linear-gradient(45deg, #1976d2 30%, #2196f3 90%)',
          color: 'white',
          borderRadius: 2
        }}
      >
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate('/leagues')}
          sx={{ color: 'white', mb: 1, opacity: 0.8, '&:hover': { opacity: 1 } }}
        >
          Back to Leagues
        </Button>
        <Typography variant="h4" fontWeight="bold">
          {isEdit ? 'Edit League' : 'Create New League'}
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9 }}>
          {isEdit ? 'Update league details and settings' : 'Set up a new league competition'}
        </Typography>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Left Column: Basic & Contact Info */}
          <Grid item xs={12} md={7}>
            <Stack spacing={3}>
              {/* Basic Information */}
              <Paper sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <InfoIcon color="primary" />
                  <Typography variant="h6">Basic Information</Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />
                
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      required
                      label="League Name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Premier League"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      label="Country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Region"
                      name="region"
                      value={formData.region}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={4}
                      label="Description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Brief description of the league..."
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.isActive}
                          onChange={handleChange}
                          name="isActive"
                          color="success"
                        />
                      }
                      label="Active League"
                    />
                  </Grid>
                </Grid>
              </Paper>

              {/* Contact Information */}
              <Paper sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <ContactIcon color="primary" />
                  <Typography variant="h6">Contact Information</Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email"
                      name="contactEmail"
                      type="email"
                      value={formData.contactEmail}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Phone"
                      name="contactPhone"
                      value={formData.contactPhone}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Website"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      placeholder="https://"
                    />
                  </Grid>
                </Grid>
              </Paper>
            </Stack>
          </Grid>

          {/* Right Column: Settings */}
          <Grid item xs={12} md={5}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <SettingsIcon color="primary" />
                <Typography variant="h6">Competition Settings</Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Points System
                  </Typography>
                  <Stack spacing={2}>
                    <TextField
                      fullWidth
                      required
                      type="number"
                      label="Points for Win"
                      name="pointsForWin"
                      value={formData.settings.pointsForWin}
                      onChange={handleSettingsChange}
                      InputProps={{ inputProps: { min: 0 } }}
                      size="small"
                    />
                    <TextField
                      fullWidth
                      required
                      type="number"
                      label="Points for Draw"
                      name="pointsForDraw"
                      value={formData.settings.pointsForDraw}
                      onChange={handleSettingsChange}
                      InputProps={{ inputProps: { min: 0 } }}
                      size="small"
                    />
                    <TextField
                      fullWidth
                      required
                      type="number"
                      label="Points for Loss"
                      name="pointsForLoss"
                      value={formData.settings.pointsForLoss}
                      onChange={handleSettingsChange}
                      InputProps={{ inputProps: { min: 0 } }}
                      size="small"
                    />
                  </Stack>
                </Grid>

                <Grid item xs={12}>
                  <Divider />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Match Rules
                  </Typography>
                  <Stack spacing={2}>
                    <TextField
                      fullWidth
                      required
                      type="number"
                      label="Max Teams per Division"
                      name="maxTeamsPerDivision"
                      value={formData.settings.maxTeamsPerDivision}
                      onChange={handleSettingsChange}
                      InputProps={{ inputProps: { min: 2 } }}
                      size="small"
                    />
                    <TextField
                      fullWidth
                      required
                      type="number"
                      label="Max Substitutions"
                      name="maxSubstitutions"
                      value={formData.settings.maxSubstitutions}
                      onChange={handleSettingsChange}
                      InputProps={{ inputProps: { min: 0, max: 10 } }}
                      size="small"
                    />
                    <TextField
                      fullWidth
                      required
                      type="number"
                      label="Match Duration (minutes)"
                      name="matchDuration"
                      value={formData.settings.matchDuration}
                      onChange={handleSettingsChange}
                      InputProps={{ 
                        inputProps: { min: 10 },
                        endAdornment: <InputAdornment position="end">min</InputAdornment>
                      }}
                      size="small"
                    />
                  </Stack>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Action Buttons */}
          <Grid item xs={12}>
            <Paper sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<CancelIcon />}
                onClick={() => navigate('/leagues')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={loading}
                size="large"
              >
                {loading ? 'Saving...' : 'Save League'}
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default LeagueForm;
