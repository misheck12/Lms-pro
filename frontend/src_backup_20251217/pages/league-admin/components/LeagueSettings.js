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
  Switch,
  FormControlLabel,
  Divider
} from '@mui/material';
import {
  Save as SaveIcon
} from '@mui/icons-material';
import axios from 'axios';

const LeagueSettings = ({ leagueId, onUpdate }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [league, setLeague] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    country: '',
    region: '',
    contactEmail: '',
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

  useEffect(() => {
    fetchLeague();
  }, [leagueId]);

  const fetchLeague = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/leagues/${leagueId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const leagueData = response.data.data;
      setLeague(leagueData);
      setFormData({
        name: leagueData.name || '',
        description: leagueData.description || '',
        country: leagueData.country || '',
        region: leagueData.region || '',
        contactEmail: leagueData.contactEmail || '',
        website: leagueData.website || '',
        isActive: leagueData.isActive !== undefined ? leagueData.isActive : true,
        settings: {
          pointsForWin: leagueData.settings?.pointsForWin || 3,
          pointsForDraw: leagueData.settings?.pointsForDraw || 1,
          pointsForLoss: leagueData.settings?.pointsForLoss || 0,
          maxTeamsPerDivision: leagueData.settings?.maxTeamsPerDivision || 20,
          minPlayersPerTeam: leagueData.settings?.minPlayersPerTeam || 11,
          maxPlayersPerTeam: leagueData.settings?.maxPlayersPerTeam || 25,
          maxSubstitutions: leagueData.settings?.maxSubstitutions || 5,
          matchDuration: leagueData.settings?.matchDuration || 90
        }
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch league');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSettingChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        [field]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      const token = localStorage.getItem('token');
      await axios.put(
        `/api/league-admin/${leagueId}/settings`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('League settings updated successfully');
      if (onUpdate) onUpdate();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update settings');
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
    <Box component="form" onSubmit={handleSubmit}>
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            League Settings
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

          {/* Basic Information */}
          <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 3, mb: 2 }}>
            Basic Information
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="League Name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Country"
                value={formData.country}
                onChange={(e) => handleChange('country', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Region"
                value={formData.region}
                onChange={(e) => handleChange('region', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Contact Email"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => handleChange('contactEmail', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Website"
                value={formData.website}
                onChange={(e) => handleChange('website', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={(e) => handleChange('isActive', e.target.checked)}
                  />
                }
                label="League Active"
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          {/* Match Settings */}
          <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
            Match Settings
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Points for Win"
                type="number"
                value={formData.settings.pointsForWin}
                onChange={(e) => handleSettingChange('pointsForWin', parseInt(e.target.value))}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Points for Draw"
                type="number"
                value={formData.settings.pointsForDraw}
                onChange={(e) => handleSettingChange('pointsForDraw', parseInt(e.target.value))}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Points for Loss"
                type="number"
                value={formData.settings.pointsForLoss}
                onChange={(e) => handleSettingChange('pointsForLoss', parseInt(e.target.value))}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Match Duration (minutes)"
                type="number"
                value={formData.settings.matchDuration}
                onChange={(e) => handleSettingChange('matchDuration', parseInt(e.target.value))}
                inputProps={{ min: 1 }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Max Substitutions"
                type="number"
                value={formData.settings.maxSubstitutions}
                onChange={(e) => handleSettingChange('maxSubstitutions', parseInt(e.target.value))}
                inputProps={{ min: 0 }}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          {/* Team Settings */}
          <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
            Team Settings
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Max Teams per Division"
                type="number"
                value={formData.settings.maxTeamsPerDivision}
                onChange={(e) => handleSettingChange('maxTeamsPerDivision', parseInt(e.target.value))}
                inputProps={{ min: 1 }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Min Players per Team"
                type="number"
                value={formData.settings.minPlayersPerTeam}
                onChange={(e) => handleSettingChange('minPlayersPerTeam', parseInt(e.target.value))}
                inputProps={{ min: 1 }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Max Players per Team"
                type="number"
                value={formData.settings.maxPlayersPerTeam}
                onChange={(e) => handleSettingChange('maxPlayersPerTeam', parseInt(e.target.value))}
                inputProps={{ min: 1 }}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              startIcon={<SaveIcon />}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LeagueSettings;
