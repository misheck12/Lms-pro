import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Alert,
  Divider,
  Chip
} from '@mui/material';
import {
  Save as SaveIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import api from '../../services/api';

const SystemSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/superadmin/settings');
      setSettings(response.data.data);
      setError('');
    } catch (err) {
      setError('Failed to load settings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      await api.put('/superadmin/settings', settings);
      setSuccess('Settings updated successfully');
      setError('');
    } catch (err) {
      setError('Failed to update settings');
      console.error(err);
    }
  };

  const handleChange = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  if (loading || !settings) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={600}>
          System Settings
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchSettings}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSaveSettings}
          >
            Save Changes
          </Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Grid container spacing={3}>
        {/* System Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                System Settings
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.system.maintenanceMode}
                    onChange={(e) => handleChange('system', 'maintenanceMode', e.target.checked)}
                  />
                }
                label="Maintenance Mode"
              />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Enable to prevent users from accessing the system
              </Typography>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.system.allowRegistration}
                    onChange={(e) => handleChange('system', 'allowRegistration', e.target.checked)}
                  />
                }
                label="Allow Registration"
              />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Allow new users to register
              </Typography>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.system.requireEmailVerification}
                    onChange={(e) => handleChange('system', 'requireEmailVerification', e.target.checked)}
                  />
                }
                label="Require Email Verification"
              />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Require users to verify their email
              </Typography>

              <TextField
                fullWidth
                type="number"
                label="Session Timeout (seconds)"
                value={settings.system.sessionTimeout}
                onChange={(e) => handleChange('system', 'sessionTimeout', parseInt(e.target.value))}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                type="number"
                label="Max Login Attempts"
                value={settings.system.maxLoginAttempts}
                onChange={(e) => handleChange('system', 'maxLoginAttempts', parseInt(e.target.value))}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Feature Flags */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Feature Flags
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.features.fixtureGeneration}
                    onChange={(e) => handleChange('features', 'fixtureGeneration', e.target.checked)}
                  />
                }
                label="Fixture Generation"
              />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Enable automatic fixture generation
              </Typography>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.features.refereeAssignment}
                    onChange={(e) => handleChange('features', 'refereeAssignment', e.target.checked)}
                  />
                }
                label="Referee Assignment"
              />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Enable referee assignment system
              </Typography>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.features.fixtureClaiming}
                    onChange={(e) => handleChange('features', 'fixtureClaiming', e.target.checked)}
                  />
                }
                label="Fixture Claiming"
              />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Allow referees to claim fixtures
              </Typography>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.features.dataExport}
                    onChange={(e) => handleChange('features', 'dataExport', e.target.checked)}
                  />
                }
                label="Data Export"
              />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Enable data export functionality
              </Typography>

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.features.notifications}
                    onChange={(e) => handleChange('features', 'notifications', e.target.checked)}
                  />
                }
                label="Notifications"
              />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Enable notification system
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* System Limits */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                System Limits
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <TextField
                fullWidth
                type="number"
                label="Max Leagues Per User"
                value={settings.limits.maxLeaguesPerUser}
                onChange={(e) => handleChange('limits', 'maxLeaguesPerUser', parseInt(e.target.value))}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                type="number"
                label="Max Teams Per League"
                value={settings.limits.maxTeamsPerLeague}
                onChange={(e) => handleChange('limits', 'maxTeamsPerLeague', parseInt(e.target.value))}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                type="number"
                label="Max Players Per Team"
                value={settings.limits.maxPlayersPerTeam}
                onChange={(e) => handleChange('limits', 'maxPlayersPerTeam', parseInt(e.target.value))}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                type="number"
                label="Max Fixtures Per Day"
                value={settings.limits.maxFixturesPerDay}
                onChange={(e) => handleChange('limits', 'maxFixturesPerDay', parseInt(e.target.value))}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Backup Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Backup Settings
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <FormControlLabel
                control={
                  <Switch
                    checked={settings.backup.enabled}
                    onChange={(e) => handleChange('backup', 'enabled', e.target.checked)}
                  />
                }
                label="Enable Automatic Backups"
              />
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Automatically backup database
              </Typography>

              <TextField
                fullWidth
                select
                label="Backup Frequency"
                value={settings.backup.frequency}
                onChange={(e) => handleChange('backup', 'frequency', e.target.value)}
                SelectProps={{ native: true }}
                sx={{ mb: 2 }}
              >
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </TextField>

              <TextField
                fullWidth
                type="number"
                label="Retention Period (days)"
                value={settings.backup.retention}
                onChange={(e) => handleChange('backup', 'retention', parseInt(e.target.value))}
                sx={{ mb: 2 }}
              />

              {settings.backup.lastBackup && (
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Last Backup:
                  </Typography>
                  <Chip
                    label={new Date(settings.backup.lastBackup).toLocaleString()}
                    size="small"
                    sx={{ mt: 1 }}
                  />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SystemSettings;
