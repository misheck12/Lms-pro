import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
  CircularProgress,
  LinearProgress,
  Divider,
  Menu,
  Alert
} from '@mui/material';
import {
  EmojiEvents as TrophyIcon,
  SportsSoccer as GoalIcon,
  AssistWalker as AssistIcon,
  Style as CardIcon,
  TrendingUp as TrendingUpIcon,
  Groups as TeamIcon,
  Assessment as AnalyticsIcon,
  Download as DownloadIcon,
  Insights as InsightsIcon
} from '@mui/icons-material';
import api from '../../services/api';

const StatisticsDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [divisions, setDivisions] = useState([]);
  const [selectedDivision, setSelectedDivision] = useState('');
  const [selectedSeason, setSelectedSeason] = useState('');
  const [topScorers, setTopScorers] = useState([]);
  const [topAssists, setTopAssists] = useState([]);
  const [disciplinary, setDisciplinary] = useState([]);
  const [teamStats, setTeamStats] = useState([]);
  const [leagueAnalytics, setLeagueAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [exportAnchor, setExportAnchor] = useState(null);

  useEffect(() => {
    fetchDivisions();
  }, []);

  useEffect(() => {
    if (selectedDivision && selectedSeason) {
      fetchStatistics();
    }
  }, [selectedDivision, selectedSeason]);

  const fetchDivisions = async () => {
    try {
      const response = await api.get('/divisions');
      setDivisions(response.data.data);
      if (response.data.data.length > 0) {
        setSelectedDivision(response.data.data[0]._id);
        setSelectedSeason(response.data.data[0].season);
      }
    } catch (err) {
      console.error('Failed to fetch divisions');
    }
  };

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [scorersRes, assistsRes, disciplinaryRes, standingsRes] = await Promise.all([
        api.get(`/statistics/divisions/${selectedDivision}/top-scorers`, {
          params: { seasonId: selectedSeason, limit: 20 }
        }),
        api.get(`/statistics/divisions/${selectedDivision}/top-assists`, {
          params: { seasonId: selectedSeason, limit: 20 }
        }),
        api.get(`/statistics/divisions/${selectedDivision}/disciplinary`, {
          params: { seasonId: selectedSeason }
        }),
        api.get(`/standings/divisions/${selectedDivision}/standings`, {
          params: { seasonId: selectedSeason }
        })
      ]);

      setTopScorers(scorersRes.data.data);
      setTopAssists(assistsRes.data.data);
      setDisciplinary(disciplinaryRes.data.data);
      
      // Calculate team statistics
      const standings = standingsRes.data.data;
      await fetchTeamStatistics(standings);
      calculateLeagueAnalytics(standings);
    } catch (err) {
      setError('Failed to fetch statistics');
      console.error('Failed to fetch statistics', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamStatistics = async (standings) => {
    try {
      const teamStatsPromises = standings.slice(0, 10).map(standing =>
        api.get(`/statistics/teams/${standing.team._id}`, {
          params: { seasonId: selectedSeason }
        })
      );
      
      const teamStatsResponses = await Promise.all(teamStatsPromises);
      const stats = teamStatsResponses.map((res, index) => ({
        team: standings[index].team,
        position: standings[index].position,
        ...res.data.data
      }));
      
      setTeamStats(stats);
    } catch (err) {
      console.error('Failed to fetch team statistics', err);
    }
  };

  const calculateLeagueAnalytics = (standings) => {
    if (!standings || standings.length === 0) return;

    const totalMatches = standings.reduce((sum, s) => sum + s.played, 0);
    const totalGoals = standings.reduce((sum, s) => sum + s.goalsFor, 0);
    const totalCards = standings.reduce((sum, s) => 
      sum + (s.statistics?.yellowCards || 0) + (s.statistics?.redCards || 0), 0
    );
    const totalCleanSheets = standings.reduce((sum, s) => sum + (s.cleanSheets || 0), 0);

    const avgGoalsPerMatch = totalMatches > 0 ? (totalGoals / totalMatches).toFixed(2) : 0;
    const homeWins = standings.reduce((sum, s) => sum + (s.home?.won || 0), 0);
    const awayWins = standings.reduce((sum, s) => sum + (s.away?.won || 0), 0);
    const draws = standings.reduce((sum, s) => sum + s.drawn, 0);

    const homeWinPercentage = totalMatches > 0 ? ((homeWins / (totalMatches / 2)) * 100).toFixed(1) : 0;
    const awayWinPercentage = totalMatches > 0 ? ((awayWins / (totalMatches / 2)) * 100).toFixed(1) : 0;
    const drawPercentage = totalMatches > 0 ? ((draws / totalMatches) * 100).toFixed(1) : 0;

    // Find most attacking and defensive teams
    const mostAttacking = [...standings].sort((a, b) => b.goalsFor - a.goalsFor)[0];
    const mostDefensive = [...standings].sort((a, b) => a.goalsAgainst - b.goalsAgainst)[0];
    const bestForm = [...standings].sort((a, b) => {
      const aFormPoints = (a.form || []).reduce((sum, r) => sum + (r === 'W' ? 3 : r === 'D' ? 1 : 0), 0);
      const bFormPoints = (b.form || []).reduce((sum, r) => sum + (r === 'W' ? 3 : r === 'D' ? 1 : 0), 0);
      return bFormPoints - aFormPoints;
    })[0];

    setLeagueAnalytics({
      totalMatches,
      totalGoals,
      avgGoalsPerMatch,
      totalCards,
      totalCleanSheets,
      homeWinPercentage,
      awayWinPercentage,
      drawPercentage,
      mostAttacking,
      mostDefensive,
      bestForm
    });
  };

  const handleExportReport = async (format) => {
    try {
      // Generate custom report data
      const reportData = {
        division: divisions.find(d => d._id === selectedDivision)?.name,
        season: selectedSeason,
        generatedAt: new Date().toISOString(),
        topScorers: topScorers.slice(0, 10),
        topAssists: topAssists.slice(0, 10),
        disciplinary: disciplinary.slice(0, 10),
        teamStats: teamStats,
        leagueAnalytics
      };

      const blob = new Blob([JSON.stringify(reportData, null, 2)], { 
        type: 'application/json' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `statistics-report-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      setExportAnchor(null);
    } catch (err) {
      setError('Failed to export report');
    }
  };

  if (loading && !leagueAnalytics) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Statistics Dashboard</Typography>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={(e) => setExportAnchor(e.currentTarget)}
          disabled={!leagueAnalytics}
        >
          Export Report
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Division</InputLabel>
                <Select
                  value={selectedDivision}
                  onChange={(e) => setSelectedDivision(e.target.value)}
                  label="Division"
                >
                  {divisions.map((division) => (
                    <MenuItem key={division._id} value={division._id}>
                      {division.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* League Analytics Overview */}
      {leagueAnalytics && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Matches
                </Typography>
                <Typography variant="h4">{leagueAnalytics.totalMatches}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Goals
                </Typography>
                <Typography variant="h4">{leagueAnalytics.totalGoals}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Avg: {leagueAnalytics.avgGoalsPerMatch} per match
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Clean Sheets
                </Typography>
                <Typography variant="h4">{leagueAnalytics.totalCleanSheets}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Cards
                </Typography>
                <Typography variant="h4">{leagueAnalytics.totalCards}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Match Outcome Distribution */}
      {leagueAnalytics && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Match Outcome Distribution
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Home Wins</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {leagueAnalytics.homeWinPercentage}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={parseFloat(leagueAnalytics.homeWinPercentage)} 
                    sx={{ height: 8, borderRadius: 1 }}
                    color="success"
                  />
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Draws</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {leagueAnalytics.drawPercentage}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={parseFloat(leagueAnalytics.drawPercentage)} 
                    sx={{ height: 8, borderRadius: 1 }}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Away Wins</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {leagueAnalytics.awayWinPercentage}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={parseFloat(leagueAnalytics.awayWinPercentage)} 
                    sx={{ height: 8, borderRadius: 1 }}
                    color="info"
                  />
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* League Insights */}
      {leagueAnalytics && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <GoalIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6">Most Attacking</Typography>
                </Box>
                <Typography variant="h5">{leagueAnalytics.mostAttacking?.team?.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {leagueAnalytics.mostAttacking?.goalsFor} goals scored
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TrendingUpIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">Best Form</Typography>
                </Box>
                <Typography variant="h5">{leagueAnalytics.bestForm?.team?.name}</Typography>
                <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
                  {leagueAnalytics.bestForm?.form?.slice(-5).map((result, idx) => (
                    <Chip
                      key={idx}
                      label={result}
                      size="small"
                      color={result === 'W' ? 'success' : result === 'D' ? 'default' : 'error'}
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <InsightsIcon color="info" sx={{ mr: 1 }} />
                  <Typography variant="h6">Best Defense</Typography>
                </Box>
                <Typography variant="h5">{leagueAnalytics.mostDefensive?.team?.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {leagueAnalytics.mostDefensive?.goalsAgainst} goals conceded
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Tabs */}
      <Paper sx={{ mb: 2 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} variant="scrollable" scrollButtons="auto">
          <Tab icon={<GoalIcon />} label="Top Scorers" />
          <Tab icon={<AssistIcon />} label="Top Assists" />
          <Tab icon={<CardIcon />} label="Disciplinary" />
          <Tab icon={<TeamIcon />} label="Team Performance" />
          <Tab icon={<AnalyticsIcon />} label="League Analytics" />
        </Tabs>
      </Paper>

      {/* Top Scorers */}
      {activeTab === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Top Scorers
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Rank</TableCell>
                    <TableCell>Player</TableCell>
                    <TableCell>Team</TableCell>
                    <TableCell align="center">Goals</TableCell>
                    <TableCell align="center">Penalties</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topScorers.map((scorer, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {index < 3 && (
                            <TrophyIcon
                              sx={{
                                mr: 1,
                                color: index === 0 ? 'gold' : index === 1 ? 'silver' : '#CD7F32'
                              }}
                            />
                          )}
                          {index + 1}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {scorer.player?.firstName} {scorer.player?.lastName}
                      </TableCell>
                      <TableCell>{scorer.team?.name || 'N/A'}</TableCell>
                      <TableCell align="center">
                        <Chip label={scorer.goals} color="success" size="small" />
                      </TableCell>
                      <TableCell align="center">{scorer.penalties}</TableCell>
                    </TableRow>
                  ))}
                  {topScorers.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        <Typography color="text.secondary">No data available</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Top Assists */}
      {activeTab === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Top Assists
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Rank</TableCell>
                    <TableCell>Player</TableCell>
                    <TableCell>Team</TableCell>
                    <TableCell align="center">Assists</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topAssists.map((assister, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {index < 3 && (
                            <TrophyIcon
                              sx={{
                                mr: 1,
                                color: index === 0 ? 'gold' : index === 1 ? 'silver' : '#CD7F32'
                              }}
                            />
                          )}
                          {index + 1}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {assister.player?.firstName} {assister.player?.lastName}
                      </TableCell>
                      <TableCell>{assister.team?.name || 'N/A'}</TableCell>
                      <TableCell align="center">
                        <Chip label={assister.assists} color="primary" size="small" />
                      </TableCell>
                    </TableRow>
                  ))}
                  {topAssists.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography color="text.secondary">No data available</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Disciplinary Records */}
      {activeTab === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Disciplinary Records
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Player</TableCell>
                    <TableCell>Team</TableCell>
                    <TableCell align="center">Yellow Cards</TableCell>
                    <TableCell align="center">Red Cards</TableCell>
                    <TableCell align="center">Total Points</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {disciplinary.map((record, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {record.player?.firstName} {record.player?.lastName}
                      </TableCell>
                      <TableCell>{record.team?.name || 'N/A'}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={record.yellowCards}
                          sx={{ bgcolor: '#FFC107', color: 'white' }}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={record.redCards}
                          color="error"
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        {record.yellowCards + record.redCards * 2}
                      </TableCell>
                    </TableRow>
                  ))}
                  {disciplinary.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        <Typography color="text.secondary">No data available</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Team Performance */}
      {activeTab === 3 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Team Performance Metrics
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Pos</TableCell>
                    <TableCell>Team</TableCell>
                    <TableCell align="center">Win %</TableCell>
                    <TableCell align="center">Avg Goals</TableCell>
                    <TableCell align="center">Avg Conceded</TableCell>
                    <TableCell align="center">Clean Sheets</TableCell>
                    <TableCell align="center">Biggest Win</TableCell>
                    <TableCell align="center">Longest Streak</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {teamStats.map((stat) => (
                    <TableRow key={stat.team._id}>
                      <TableCell>{stat.position}</TableCell>
                      <TableCell>{stat.team.name}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={`${((stat.won / stat.played) * 100).toFixed(1)}%`}
                          size="small"
                          color={stat.won / stat.played > 0.5 ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell align="center">{stat.averageGoalsScored}</TableCell>
                      <TableCell align="center">{stat.averageGoalsConceded}</TableCell>
                      <TableCell align="center">{stat.cleanSheets}</TableCell>
                      <TableCell align="center">
                        {stat.biggestWin ? `${stat.biggestWin.goalsFor}-${stat.biggestWin.goalsAgainst}` : '-'}
                      </TableCell>
                      <TableCell align="center">
                        {stat.longestWinStreak > 0 ? `${stat.longestWinStreak}W` : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                  {teamStats.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} align="center">
                        <Typography color="text.secondary">No data available</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* League Analytics */}
      {activeTab === 4 && leagueAnalytics && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Scoring Trends
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Average Goals Per Match
                  </Typography>
                  <Typography variant="h4">{leagueAnalytics.avgGoalsPerMatch}</Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Total Goals Scored
                  </Typography>
                  <Typography variant="h4">{leagueAnalytics.totalGoals}</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Clean Sheet Percentage
                  </Typography>
                  <Typography variant="h4">
                    {((leagueAnalytics.totalCleanSheets / leagueAnalytics.totalMatches) * 100).toFixed(1)}%
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Discipline Analysis
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Total Cards Issued
                  </Typography>
                  <Typography variant="h4">{leagueAnalytics.totalCards}</Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Cards Per Match
                  </Typography>
                  <Typography variant="h4">
                    {(leagueAnalytics.totalCards / leagueAnalytics.totalMatches).toFixed(2)}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Home vs Away Performance
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 2, bgcolor: 'success.light', color: 'success.contrastText' }}>
                      <Typography variant="body2">Home Advantage</Typography>
                      <Typography variant="h3">{leagueAnalytics.homeWinPercentage}%</Typography>
                      <Typography variant="caption">Home teams winning</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 2, bgcolor: 'grey.300' }}>
                      <Typography variant="body2">Draws</Typography>
                      <Typography variant="h3">{leagueAnalytics.drawPercentage}%</Typography>
                      <Typography variant="caption">Matches ending in draw</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 2, bgcolor: 'info.light', color: 'info.contrastText' }}>
                      <Typography variant="body2">Away Success</Typography>
                      <Typography variant="h3">{leagueAnalytics.awayWinPercentage}%</Typography>
                      <Typography variant="caption">Away teams winning</Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Performance Insights
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Most Consistent
                      </Typography>
                      <Typography variant="h6">{leagueAnalytics.bestForm?.team?.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Best recent form
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Highest Scoring
                      </Typography>
                      <Typography variant="h6">{leagueAnalytics.mostAttacking?.team?.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {leagueAnalytics.mostAttacking?.goalsFor} goals
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Strongest Defense
                      </Typography>
                      <Typography variant="h6">{leagueAnalytics.mostDefensive?.team?.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {leagueAnalytics.mostDefensive?.goalsAgainst} conceded
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Export Menu */}
      <Menu
        anchorEl={exportAnchor}
        open={Boolean(exportAnchor)}
        onClose={() => setExportAnchor(null)}
      >
        <MenuItem onClick={() => handleExportReport('json')}>Export as JSON</MenuItem>
        <MenuItem onClick={() => handleExportReport('csv')}>Export as CSV</MenuItem>
        <MenuItem onClick={() => handleExportReport('pdf')}>Export as PDF</MenuItem>
      </Menu>
    </Box>
  );
};

export default StatisticsDashboard;
