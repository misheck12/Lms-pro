import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider
} from '@mui/material';
import axios from 'axios';

const TeamFixtures = ({ teamId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [upcomingFixtures, setUpcomingFixtures] = useState([]);
  const [pastFixtures, setPastFixtures] = useState([]);

  useEffect(() => {
    fetchFixtures();
  }, [teamId]);

  const fetchFixtures = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch upcoming fixtures
      const upcomingResponse = await axios.get(
        `/api/team-manager/${teamId}/fixtures?upcoming=true`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUpcomingFixtures(upcomingResponse.data.data);

      // Fetch past fixtures
      const pastResponse = await axios.get(
        `/api/team-manager/${teamId}/fixtures?status=completed`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPastFixtures(pastResponse.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch fixtures');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'primary';
      case 'completed': return 'success';
      case 'postponed': return 'warning';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getResultChip = (fixture) => {
    const isHome = fixture.homeTeam?._id === teamId;
    const teamScore = isHome ? fixture.result?.homeScore : fixture.result?.awayScore;
    const opponentScore = isHome ? fixture.result?.awayScore : fixture.result?.homeScore;
    
    if (teamScore === undefined) return null;
    
    const result = teamScore > opponentScore ? 'W' : teamScore < opponentScore ? 'L' : 'D';
    const resultColor = result === 'W' ? 'success' : result === 'L' ? 'error' : 'default';
    
    return <Chip label={result} size="small" color={resultColor} sx={{ mr: 1 }} />;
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
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Fixtures
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ mb: 2 }}>
            <Tab label={`Upcoming (${upcomingFixtures.length})`} />
            <Tab label={`Past Results (${pastFixtures.length})`} />
          </Tabs>

          {activeTab === 0 && (
            <List>
              {upcomingFixtures.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No upcoming fixtures
                </Typography>
              ) : (
                upcomingFixtures.map((fixture, index) => (
                  <Box key={fixture._id}>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body1" fontWeight={600}>
                              {fixture.homeTeam?.name} vs {fixture.awayTeam?.name}
                            </Typography>
                            <Chip
                              label={fixture.status}
                              size="small"
                              color={getStatusColor(fixture.status)}
                            />
                          </Box>
                        }
                        secondary={
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              📅 {new Date(fixture.scheduledDate).toLocaleString()}
                            </Typography>
                            {fixture.venue && (
                              <Typography variant="body2" color="text.secondary">
                                📍 {fixture.venue}
                              </Typography>
                            )}
                            {fixture.division && (
                              <Typography variant="body2" color="text.secondary">
                                🏆 {fixture.division.name}
                              </Typography>
                            )}
                            {fixture.referee && (
                              <Typography variant="body2" color="text.secondary">
                                👨‍⚖️ Referee: {fixture.referee.name}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < upcomingFixtures.length - 1 && <Divider />}
                  </Box>
                ))
              )}
            </List>
          )}

          {activeTab === 1 && (
            <List>
              {pastFixtures.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No past fixtures
                </Typography>
              ) : (
                pastFixtures.map((fixture, index) => (
                  <Box key={fixture._id}>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {getResultChip(fixture)}
                            <Typography variant="body1" fontWeight={600}>
                              {fixture.homeTeam?.name} {fixture.result?.homeScore} - {fixture.result?.awayScore} {fixture.awayTeam?.name}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              📅 {new Date(fixture.scheduledDate).toLocaleDateString()}
                            </Typography>
                            {fixture.venue && (
                              <Typography variant="body2" color="text.secondary">
                                📍 {fixture.venue}
                              </Typography>
                            )}
                            {fixture.division && (
                              <Typography variant="body2" color="text.secondary">
                                🏆 {fixture.division.name}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < pastFixtures.length - 1 && <Divider />}
                  </Box>
                ))
              )}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default TeamFixtures;
