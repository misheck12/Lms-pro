import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  Alert,
  Slider,
  Divider
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import axios from 'axios';

const MatchStatistics = ({ fixture, onUpdate }) => {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({
    homeTeam: {
      possession: 50,
      shots: 0,
      shotsOnTarget: 0,
      corners: 0,
      fouls: 0,
      offsides: 0,
      yellowCards: 0,
      redCards: 0,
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
      yellowCards: 0,
      redCards: 0,
      passes: 0,
      passAccuracy: 0,
      tackles: 0,
      saves: 0
    }
  });

  useEffect(() => {
    if (fixture.statistics) {
      setStats({
        homeTeam: { ...stats.homeTeam, ...fixture.statistics.homeTeam },
        awayTeam: { ...stats.awayTeam, ...fixture.statistics.awayTeam }
      });
    }
  }, [fixture]);

  const handleStatChange = (team, field, value) => {
    setStats(prev => ({
      ...prev,
      [team]: {
        ...prev[team],
        [field]: parseFloat(value) || 0
      }
    }));

    // Auto-adjust possession to total 100%
    if (field === 'possession') {
      const otherTeam = team === 'homeTeam' ? 'awayTeam' : 'homeTeam';
      setStats(prev => ({
        ...prev,
        [otherTeam]: {
          ...prev[otherTeam],
          possession: 100 - (parseFloat(value) || 0)
        }
      }));
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      await axios.put(
        `/api/data-clerk/matches/${fixture._id}/statistics`,
        stats,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess('Statistics saved successfully');
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save statistics');
    } finally {
      setSaving(false);
    }
  };

  const StatField = ({ label, team, field, max = 100, step = 1 }) => (
    <Grid item xs={12} sm={6} md={4}>
      <TextField
        fullWidth
        label={label}
        type="number"
        value={stats[team][field]}
        onChange={(e) => handleStatChange(team, field, e.target.value)}
        inputProps={{ min: 0, max, step }}
        size="small"
      />
    </Grid>
  );

  return (
    <Box>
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

      {/* Possession Slider */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Possession
          </Typography>
          <Box sx={{ px: 2 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={3}>
                <Typography variant="h6" textAlign="center">
                  {fixture.homeTeam?.name}
                </Typography>
                <Typography variant="h4" textAlign="center" color="primary">
                  {stats.homeTeam.possession}%
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Slider
                  value={stats.homeTeam.possession}
                  onChange={(e, value) => handleStatChange('homeTeam', 'possession', value)}
                  min={0}
                  max={100}
                  marks={[
                    { value: 0, label: '0%' },
                    { value: 50, label: '50%' },
                    { value: 100, label: '100%' }
                  ]}
                />
              </Grid>
              <Grid item xs={3}>
                <Typography variant="h6" textAlign="center">
                  {fixture.awayTeam?.name}
                </Typography>
                <Typography variant="h4" textAlign="center" color="secondary">
                  {stats.awayTeam.possession}%
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>

      {/* Home Team Statistics */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            {fixture.homeTeam?.name} Statistics
          </Typography>
          <Grid container spacing={2}>
            <StatField label="Shots" team="homeTeam" field="shots" max={50} />
            <StatField label="Shots on Target" team="homeTeam" field="shotsOnTarget" max={50} />
            <StatField label="Corners" team="homeTeam" field="corners" max={30} />
            <StatField label="Fouls" team="homeTeam" field="fouls" max={50} />
            <StatField label="Offsides" team="homeTeam" field="offsides" max={30} />
            <StatField label="Yellow Cards" team="homeTeam" field="yellowCards" max={10} />
            <StatField label="Red Cards" team="homeTeam" field="redCards" max={5} />
            <StatField label="Passes" team="homeTeam" field="passes" max={1000} />
            <StatField label="Pass Accuracy %" team="homeTeam" field="passAccuracy" max={100} step={0.1} />
            <StatField label="Tackles" team="homeTeam" field="tackles" max={100} />
            <StatField label="Saves" team="homeTeam" field="saves" max={30} />
          </Grid>
        </CardContent>
      </Card>

      {/* Away Team Statistics */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            {fixture.awayTeam?.name} Statistics
          </Typography>
          <Grid container spacing={2}>
            <StatField label="Shots" team="awayTeam" field="shots" max={50} />
            <StatField label="Shots on Target" team="awayTeam" field="shotsOnTarget" max={50} />
            <StatField label="Corners" team="awayTeam" field="corners" max={30} />
            <StatField label="Fouls" team="awayTeam" field="fouls" max={50} />
            <StatField label="Offsides" team="awayTeam" field="offsides" max={30} />
            <StatField label="Yellow Cards" team="awayTeam" field="yellowCards" max={10} />
            <StatField label="Red Cards" team="awayTeam" field="redCards" max={5} />
            <StatField label="Passes" team="awayTeam" field="passes" max={1000} />
            <StatField label="Pass Accuracy %" team="awayTeam" field="passAccuracy" max={100} step={0.1} />
            <StatField label="Tackles" team="awayTeam" field="tackles" max={100} />
            <StatField label="Saves" team="awayTeam" field="saves" max={30} />
          </Grid>
        </CardContent>
      </Card>

      {/* Save Button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<SaveIcon />}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Statistics'}
        </Button>
      </Box>
    </Box>
  );
};

export default MatchStatistics;
