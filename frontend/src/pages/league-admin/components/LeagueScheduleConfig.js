import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  CalendarMonth as CalendarIcon
} from '@mui/icons-material';
import axios from 'axios';

const LeagueScheduleConfig = ({ leagueId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [schedule, setSchedule] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState('');

  useEffect(() => {
    fetchSeasons();
  }, [leagueId]);

  useEffect(() => {
    if (selectedSeason) {
      fetchSchedule();
    }
  }, [leagueId, selectedSeason]);

  const fetchSeasons = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/seasons?league=${leagueId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const seasonData = response.data.data || [];
      setSeasons(seasonData);
      
      // Auto-select active season or first season
      const activeSeason = seasonData.find(s => s.status === 'active');
      if (activeSeason) {
        setSelectedSeason(activeSeason._id);
      } else if (seasonData.length > 0) {
        setSelectedSeason(seasonData[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch seasons');
    }
  };

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `/api/league-admin/${leagueId}/schedule?seasonId=${selectedSeason}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSchedule(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch schedule');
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

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={600}>
              Schedule Configuration
            </Typography>
            
            <FormControl sx={{ minWidth: 250 }}>
              <InputLabel>Select Season</InputLabel>
              <Select
                value={selectedSeason}
                onChange={(e) => setSelectedSeason(e.target.value)}
                label="Select Season"
              >
                {seasons.map((season) => (
                  <MenuItem key={season._id} value={season._id}>
                    {season.name} ({season.status})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {schedule && (
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Total Fixtures
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {schedule.total}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Divisions
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {schedule.byDivision?.length || 0}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">
                      Rounds
                    </Typography>
                    <Typography variant="h4" fontWeight={700}>
                      {Object.keys(schedule.byRound || {}).length}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Fixtures by Division */}
      {schedule?.byDivision && schedule.byDivision.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Fixtures by Division
            </Typography>
            {schedule.byDivision.map((divisionData) => (
              <Accordion key={divisionData.division?._id || 'unassigned'}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                    <Typography fontWeight={600}>
                      {divisionData.division?.name || 'Unassigned'}
                    </Typography>
                    <Chip 
                      label={`${divisionData.fixtures.length} fixtures`} 
                      size="small" 
                    />
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <List>
                    {divisionData.fixtures.slice(0, 10).map((fixture, index) => (
                      <Box key={fixture._id}>
                        <ListItem>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2">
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
                              <Box>
                                <Typography variant="caption" color="text.secondary">
                                  Round {fixture.round} • {new Date(fixture.scheduledDate).toLocaleString()}
                                </Typography>
                                {fixture.referee && (
                                  <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                    • Referee: {fixture.referee.name}
                                  </Typography>
                                )}
                              </Box>
                            }
                          />
                        </ListItem>
                        {index < divisionData.fixtures.slice(0, 10).length - 1 && <Divider />}
                      </Box>
                    ))}
                    {divisionData.fixtures.length > 10 && (
                      <ListItem>
                        <ListItemText
                          primary={
                            <Typography variant="body2" color="text.secondary" align="center">
                              ... and {divisionData.fixtures.length - 10} more fixtures
                            </Typography>
                          }
                        />
                      </ListItem>
                    )}
                  </List>
                </AccordionDetails>
              </Accordion>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Fixtures by Round */}
      {schedule?.byRound && Object.keys(schedule.byRound).length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Fixtures by Round
            </Typography>
            {Object.entries(schedule.byRound).map(([round, fixtures]) => (
              <Accordion key={round}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CalendarIcon color="action" />
                    <Typography fontWeight={600}>
                      Round {round}
                    </Typography>
                    <Chip label={`${fixtures.length} fixtures`} size="small" />
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <List>
                    {fixtures.map((fixture, index) => (
                      <Box key={fixture._id}>
                        <ListItem>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2">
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
                              <Typography variant="caption" color="text.secondary">
                                {new Date(fixture.scheduledDate).toLocaleString()} • {fixture.division?.name}
                              </Typography>
                            }
                          />
                        </ListItem>
                        {index < fixtures.length - 1 && <Divider />}
                      </Box>
                    ))}
                  </List>
                </AccordionDetails>
              </Accordion>
            ))}
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default LeagueScheduleConfig;
