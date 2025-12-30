import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Button,
  Alert,
  Chip,
  Grid,
  IconButton,
  Divider
} from '@mui/material';
import {
  PlayArrow as StartIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Save as SaveIcon,
  SaveAs as AutoSaveIcon
} from '@mui/icons-material';
import { format } from 'date-fns';
import axios from 'axios';
import MatchHeader from './MatchHeader';
import MatchEvents from './MatchEvents';
import MatchStatistics from './MatchStatistics';
import PlayerPerformance from './PlayerPerformance';

const MatchDataEntry = ({ matchDetails, onUpdate }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [lastSaved, setLastSaved] = useState(null);

  const { fixture, lineups } = matchDetails;

  useEffect(() => {
    // Auto-save every 30 seconds if enabled
    if (autoSave) {
      const interval = setInterval(() => {
        handleAutoSave();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [autoSave]);

  const handleAutoSave = async () => {
    setLastSaved(new Date());
    // Auto-save is passive, just update timestamp
  };

  const handleStatusChange = async (newStatus) => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      await axios.put(
        `/api/data-clerk/matches/${fixture._id}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(`Match status updated to ${newStatus}`);
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update status');
    } finally {
      setSaving(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const getStatusActions = () => {
    switch (fixture.status) {
      case 'scheduled':
        return (
          <Button
            variant="contained"
            color="success"
            startIcon={<StartIcon />}
            onClick={() => handleStatusChange('live')}
            disabled={saving}
          >
            Start Match
          </Button>
        );
      case 'live':
        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="contained"
              color="error"
              startIcon={<StopIcon />}
              onClick={() => handleStatusChange('completed')}
              disabled={saving}
            >
              End Match
            </Button>
          </Box>
        );
      case 'completed':
        return (
          <Chip label="Match Completed" color="success" />
        );
      default:
        return null;
    }
  };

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

      {/* Match Header */}
      <MatchHeader fixture={fixture} />

      {/* Status Controls */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              {getStatusActions()}
              <Chip
                label={fixture.status.toUpperCase()}
                color={fixture.status === 'live' ? 'error' : 'default'}
                variant={fixture.status === 'live' ? 'filled' : 'outlined'}
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <IconButton
                color={autoSave ? 'primary' : 'default'}
                onClick={() => setAutoSave(!autoSave)}
                title={autoSave ? 'Auto-save enabled' : 'Auto-save disabled'}
              >
                <AutoSaveIcon />
              </IconButton>
              {lastSaved && (
                <Typography variant="caption" color="text.secondary">
                  Last saved: {format(lastSaved, 'HH:mm:ss')}
                </Typography>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Data Entry Tabs */}
      <Card>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Match Events" />
          <Tab label="Match Statistics" />
          <Tab label="Player Performance" />
        </Tabs>

        <CardContent>
          {activeTab === 0 && (
            <MatchEvents
              fixture={fixture}
              lineups={lineups}
              onUpdate={onUpdate}
            />
          )}
          {activeTab === 1 && (
            <MatchStatistics
              fixture={fixture}
              onUpdate={onUpdate}
            />
          )}
          {activeTab === 2 && (
            <PlayerPerformance
              fixture={fixture}
              lineups={lineups}
              onUpdate={onUpdate}
            />
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default MatchDataEntry;
