import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Grid,
  Divider,
  Alert
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import api from '../../../services/api';

const GlobalSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await api.get('/superadmin/settings');
      setSettings(response.data.data);
    } catch (err) {
      setError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await api.put('/superadmin/settings', settings);
      setSuccess('Settings updated successfully');
    } catch (err) {
      setError('Failed to update settings');
    }
  };

  if (!settings) return null;

  return (
    <Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>System Settings</Typography>
              <Divider sx={{ mb: 2 }} />
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.system.maintenanceMode}
                    onChange={(e) => setSettings({
                      ...settings,
                      system: { ...settings.system, maintenanceMode: e.target.checked }
                    })}
                  />
                }
                label="Maintenance Mode"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.system.allowRegistration}
                    onChange={(e) => setSettings({
                      ...settings,
                      system: { ...settings.system, allowRegistration: e.target.checked }
                    })}
                  />
                }
                label="Allow Registration"
              />
              <TextField
                fullWidth
                label="Session Timeout (seconds)"
                type="number"
                value={settings.system.sessionTimeout}
                onChange={(e) => setSettings({
                  ...settings,
                  system: { ...settings.system, sessionTimeout: parseInt(e.target.value) }
                })}
                sx={{ mt: 2 }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Feature Flags</Typography>
              <Divider sx={{ mb: 2 }} />
              {Object.entries(settings.features).map(([key, value]) => (
                <FormControlLabel
                  key={key}
                  control={
                    <Switch
                      checked={value}
                      onChange={(e) => setSettings({
                        ...settings,
                        features: { ...settings.features, [key]: e.target.checked }
                      })}
                    />
                  }
                  label={key.replace(/([A-Z])/g, ' $1').trim()}
                />
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            size="large"
          >
            Save Settings
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default GlobalSettings;
