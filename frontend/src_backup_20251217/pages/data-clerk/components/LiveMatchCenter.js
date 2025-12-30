import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Button,
  Chip,
  Divider
} from '@mui/material';
import {
  PlayArrow as StartIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import axios from 'axios';
import MatchSelector from './MatchSelector';
import MatchDataEntry from './MatchDataEntry';

const LiveMatchCenter = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liveMatches, setLiveMatches] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [matchDetails, setMatchDetails] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchLiveMatches();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchLiveMatches, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedMatch) {
      fetchMatchDetails(selectedMatch);
    }
  }, [selectedMatch]);

  const fetchLiveMatches = async () => {
    try {
      setRefreshing(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/data-clerk/live-matches', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLiveMatches(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch live matches');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchMatchDetails = async (fixtureId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/data-clerk/matches/${fixtureId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMatchDetails(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch match details');
    }
  };

  const handleMatchSelect = (fixtureId) => {
    setSelectedMatch(fixtureId);
  };

  const handleMatchUpdate = () => {
    if (selectedMatch) {
      fetchMatchDetails(selectedMatch);
    }
    fetchLiveMatches();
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

      <Grid container spacing={3}>
        {/* Match Selector Panel */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>
                  Live & Upcoming Matches
                </Typography>
                <Button
                  size="small"
                  startIcon={<RefreshIcon />}
                  onClick={fetchLiveMatches}
                  disabled={refreshing}
                >
                  Refresh
                </Button>
              </Box>

              {liveMatches.length === 0 ? (
                <Alert severity="info">No live or upcoming matches</Alert>
              ) : (
                <MatchSelector
                  matches={liveMatches}
                  selectedMatch={selectedMatch}
                  onSelectMatch={handleMatchSelect}
                />
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Match Data Entry Panel */}
        <Grid item xs={12} md={8}>
          {!selectedMatch ? (
            <Card>
              <CardContent>
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <StartIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    Select a match to begin data entry
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          ) : matchDetails ? (
            <MatchDataEntry
              matchDetails={matchDetails}
              onUpdate={handleMatchUpdate}
            />
          ) : (
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress />
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default LiveMatchCenter;
