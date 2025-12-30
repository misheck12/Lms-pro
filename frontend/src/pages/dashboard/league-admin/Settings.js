import React, { useState, useEffect } from 'react';
import {
  Button,
  TextField,
  CircularProgress,
  Alert,
  Switch,
  FormControlLabel,
  Divider
} from '@mui/material';
import { Save } from '@mui/icons-material';
import { useLeague } from '../../../context/LeagueContext';
import api from '../../../services/api';

const Settings = () => {
  const { selectedLeague, refreshLeagues } = useLeague();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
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
    if (selectedLeague) {
      fetchLeague();
    }
  }, [selectedLeague]);

  const fetchLeague = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      await new Promise(r => setTimeout(r, 500));
      
      setFormData({
        name: selectedLeague.name || 'Premier League',
        description: 'The top tier football league in Zambia, featuring the best clubs from across the nation.',
        country: 'Zambia',
        region: 'Southern Africa',
        contactEmail: 'admin@premierleague.zm',
        website: 'https://premierleague.zm',
        isActive: true,
        settings: {
          pointsForWin: 3,
          pointsForDraw: 1,
          pointsForLoss: 0,
          maxTeamsPerDivision: 18,
          minPlayersPerTeam: 18,
          maxPlayersPerTeam: 30,
          maxSubstitutions: 5,
          matchDuration: 90
        }
      });
    } catch (err) {
      setError('Failed to fetch league details');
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
      // Mock API call
      await new Promise(r => setTimeout(r, 800));
      setSuccess('League settings updated successfully');
      if (refreshLeagues) refreshLeagues();
    } catch (err) {
      setError('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (!selectedLeague) return null;

  if (loading) {
    return <div className="flex justify-center p-12"><CircularProgress /></div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">League Settings</h1>
          <p className="text-muted-foreground">Configure {selectedLeague.name} settings</p>
        </div>
        <Button
          type="submit"
          variant="contained"
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <Save />}
          disabled={saving}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>

      {/* Alerts */}
      {error && (
        <Alert severity="error" onClose={() => setError('')} className="rounded-lg">
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" onClose={() => setSuccess('')} className="rounded-lg">
          {success}
        </Alert>
      )}

      {/* Basic Information */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground mb-4">Basic Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField
            fullWidth
            label="League Name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            required
          />
          <TextField
            fullWidth
            label="Country"
            value={formData.country}
            onChange={(e) => handleChange('country', e.target.value)}
            required
          />
          <TextField
            fullWidth
            label="Region"
            value={formData.region}
            onChange={(e) => handleChange('region', e.target.value)}
          />
          <TextField
            fullWidth
            label="Contact Email"
            type="email"
            value={formData.contactEmail}
            onChange={(e) => handleChange('contactEmail', e.target.value)}
          />
          <TextField
            fullWidth
            label="Website"
            value={formData.website}
            onChange={(e) => handleChange('website', e.target.value)}
          />
          <div className="flex items-center">
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) => handleChange('isActive', e.target.checked)}
                  color="primary"
                />
              }
              label="League Active"
            />
          </div>
        </div>
        
        <div className="mt-4">
          <TextField
            fullWidth
            label="Description"
            multiline
            rows={3}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
          />
        </div>
      </div>

      {/* Match Settings */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground mb-4">Match Settings</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <TextField
            fullWidth
            label="Points for Win"
            type="number"
            value={formData.settings.pointsForWin}
            onChange={(e) => handleSettingChange('pointsForWin', parseInt(e.target.value) || 0)}
            inputProps={{ min: 0 }}
          />
          <TextField
            fullWidth
            label="Points for Draw"
            type="number"
            value={formData.settings.pointsForDraw}
            onChange={(e) => handleSettingChange('pointsForDraw', parseInt(e.target.value) || 0)}
            inputProps={{ min: 0 }}
          />
          <TextField
            fullWidth
            label="Points for Loss"
            type="number"
            value={formData.settings.pointsForLoss}
            onChange={(e) => handleSettingChange('pointsForLoss', parseInt(e.target.value) || 0)}
            inputProps={{ min: 0 }}
          />
          <TextField
            fullWidth
            label="Match Duration (minutes)"
            type="number"
            value={formData.settings.matchDuration}
            onChange={(e) => handleSettingChange('matchDuration', parseInt(e.target.value) || 90)}
            inputProps={{ min: 1 }}
          />
          <TextField
            fullWidth
            label="Max Substitutions"
            type="number"
            value={formData.settings.maxSubstitutions}
            onChange={(e) => handleSettingChange('maxSubstitutions', parseInt(e.target.value) || 5)}
            inputProps={{ min: 0 }}
          />
        </div>
      </div>

      {/* Team Settings */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground mb-4">Team Settings</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <TextField
            fullWidth
            label="Max Teams per Division"
            type="number"
            value={formData.settings.maxTeamsPerDivision}
            onChange={(e) => handleSettingChange('maxTeamsPerDivision', parseInt(e.target.value) || 20)}
            inputProps={{ min: 1 }}
          />
          <TextField
            fullWidth
            label="Min Players per Team"
            type="number"
            value={formData.settings.minPlayersPerTeam}
            onChange={(e) => handleSettingChange('minPlayersPerTeam', parseInt(e.target.value) || 11)}
            inputProps={{ min: 1 }}
          />
          <TextField
            fullWidth
            label="Max Players per Team"
            type="number"
            value={formData.settings.maxPlayersPerTeam}
            onChange={(e) => handleSettingChange('maxPlayersPerTeam', parseInt(e.target.value) || 25)}
            inputProps={{ min: 1 }}
          />
        </div>
      </div>

      {/* Footer Save Button (Mobile) */}
      <div className="md:hidden">
        <Button
          type="submit"
          variant="contained"
          fullWidth
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <Save />}
          disabled={saving}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </form>
  );
};

export default Settings;
