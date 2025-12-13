import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  Alert,
  Menu,
  MenuItem,
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  Tooltip,
  LinearProgress,
  CircularProgress
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Remove as RemoveIcon
} from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import api from '../../services/api';

const StandingsTable = ({ divisionId: propDivisionId }) => {
  const { divisionId: paramDivisionId } = useParams();
  const divisionId = propDivisionId || paramDivisionId;
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [exportAnchor, setExportAnchor] = useState(null);

  useEffect(() => {
    if (divisionId) {
      fetchStandings();
    } else {
      setLoading(false);
    }
  }, [divisionId]);

  const fetchStandings = async () => {
    if (!divisionId) return;
    try {
      setLoading(true);
      const response = await api.get(`/standings/divisions/${divisionId}/standings`);
      setStandings(response.data.data);
    } catch (err) {
      setError('Failed to fetch standings');
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async () => {
    try {
      setLoading(true);
      await api.post(`/standings/divisions/${divisionId}/standings/recalculate`);
      await fetchStandings();
    } catch (err) {
      setError('Failed to recalculate standings');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format) => {
    try {
      const response = await api.get(
        `/standings/divisions/${divisionId}/standings/export`,
        {
          params: { format },
          responseType: format === 'pdf' ? 'blob' : 'text'
        }
      );

      const blob = format === 'pdf' 
        ? response.data 
        : new Blob([response.data], { 
            type: format === 'csv' ? 'text/csv' : 'application/json' 
          });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `standings-${Date.now()}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      setExportAnchor(null);
    } catch (err) {
      setError(`Failed to export as ${format.toUpperCase()}`);
    }
  };

  const getFormChip = (result) => {
    const colors = { W: 'success', D: 'default', L: 'error' };
    return (
      <Chip
        label={result}
        color={colors[result]}
        size="small"
        sx={{ minWidth: 30, height: 20 }}
      />
    );
  };

  const getPositionIndicator = (change) => {
    if (!change) return <RemoveIcon fontSize="small" color="disabled" />;
    
    if (change > 0) {
      return (
        <Tooltip title={`Up ${change} position${change > 1 ? 's' : ''}`}>
          <TrendingUpIcon color="success" fontSize="small" />
        </Tooltip>
      );
    } else if (change < 0) {
      return (
        <Tooltip title={`Down ${Math.abs(change)} position${Math.abs(change) > 1 ? 's' : ''}`}>
          <TrendingDownIcon color="error" fontSize="small" />
        </Tooltip>
      );
    }
    return <RemoveIcon fontSize="small" color="disabled" />;
  };

  const getPositionColor = (position, total) => {
    if (position <= 4) return '#4caf50'; // Champions League
    if (position <= 6) return '#2196f3'; // Europa League
    if (position >= total - 2) return '#f44336'; // Relegation
    return 'transparent';
  };

  const renderOverallTable = () => (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell width={50}>Pos</TableCell>
            <TableCell width={50}></TableCell>
            <TableCell>Team</TableCell>
            <TableCell align="center">P</TableCell>
            <TableCell align="center">W</TableCell>
            <TableCell align="center">D</TableCell>
            <TableCell align="center">L</TableCell>
            <TableCell align="center">GF</TableCell>
            <TableCell align="center">GA</TableCell>
            <TableCell align="center">GD</TableCell>
            <TableCell align="center">Pts</TableCell>
            <TableCell align="center">Form</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {standings.map((standing) => (
            <TableRow 
              key={standing._id} 
              hover
              sx={{
                borderLeft: `4px solid ${getPositionColor(standing.position, standings.length)}`
              }}
            >
              <TableCell>
                <Typography variant="body2" fontWeight="bold">
                  {standing.position}
                </Typography>
              </TableCell>
              <TableCell>
                {getPositionIndicator(standing.positionChange)}
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {standing.team?.logo && (
                    <img
                      src={standing.team.logo}
                      alt={standing.team.name}
                      style={{ width: 24, height: 24, marginRight: 8 }}
                    />
                  )}
                  <Typography variant="body2">
                    {standing.team?.name}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell align="center">{standing.played}</TableCell>
              <TableCell align="center">{standing.won}</TableCell>
              <TableCell align="center">{standing.drawn}</TableCell>
              <TableCell align="center">{standing.lost}</TableCell>
              <TableCell align="center">{standing.goalsFor}</TableCell>
              <TableCell align="center">{standing.goalsAgainst}</TableCell>
              <TableCell align="center">
                <Typography
                  variant="body2"
                  color={standing.goalDifference > 0 ? 'success.main' : standing.goalDifference < 0 ? 'error.main' : 'text.primary'}
                >
                  {standing.goalDifference > 0 ? '+' : ''}{standing.goalDifference}
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Typography variant="body2" fontWeight="bold">
                  {standing.points}
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                  {standing.form?.slice(-5).map((result, idx) => (
                    <span key={idx}>{getFormChip(result)}</span>
                  ))}
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderHomeAwayTable = () => (
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}>
        <Paper>
          <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
            <Typography variant="h6">Home Form</Typography>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Team</TableCell>
                  <TableCell align="center">P</TableCell>
                  <TableCell align="center">W</TableCell>
                  <TableCell align="center">D</TableCell>
                  <TableCell align="center">L</TableCell>
                  <TableCell align="center">GF</TableCell>
                  <TableCell align="center">GA</TableCell>
                  <TableCell align="center">Pts</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {[...standings]
                  .sort((a, b) => {
                    const aPts = (a.home?.won || 0) * 3 + (a.home?.drawn || 0);
                    const bPts = (b.home?.won || 0) * 3 + (b.home?.drawn || 0);
                    return bPts - aPts;
                  })
                  .map((standing) => {
                    const homePts = (standing.home?.won || 0) * 3 + (standing.home?.drawn || 0);
                    return (
                      <TableRow key={standing._id}>
                        <TableCell>{standing.team?.name}</TableCell>
                        <TableCell align="center">{standing.home?.played || 0}</TableCell>
                        <TableCell align="center">{standing.home?.won || 0}</TableCell>
                        <TableCell align="center">{standing.home?.drawn || 0}</TableCell>
                        <TableCell align="center">{standing.home?.lost || 0}</TableCell>
                        <TableCell align="center">{standing.home?.goalsFor || 0}</TableCell>
                        <TableCell align="center">{standing.home?.goalsAgainst || 0}</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                          {homePts}
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Grid>
      <Grid item xs={12} md={6}>
        <Paper>
          <Box sx={{ p: 2, bgcolor: 'secondary.main', color: 'white' }}>
            <Typography variant="h6">Away Form</Typography>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Team</TableCell>
                  <TableCell align="center">P</TableCell>
                  <TableCell align="center">W</TableCell>
                  <TableCell align="center">D</TableCell>
                  <TableCell align="center">L</TableCell>
                  <TableCell align="center">GF</TableCell>
                  <TableCell align="center">GA</TableCell>
                  <TableCell align="center">Pts</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {[...standings]
                  .sort((a, b) => {
                    const aPts = (a.away?.won || 0) * 3 + (a.away?.drawn || 0);
                    const bPts = (b.away?.won || 0) * 3 + (b.away?.drawn || 0);
                    return bPts - aPts;
                  })
                  .map((standing) => {
                    const awayPts = (standing.away?.won || 0) * 3 + (standing.away?.drawn || 0);
                    return (
                      <TableRow key={standing._id}>
                        <TableCell>{standing.team?.name}</TableCell>
                        <TableCell align="center">{standing.away?.played || 0}</TableCell>
                        <TableCell align="center">{standing.away?.won || 0}</TableCell>
                        <TableCell align="center">{standing.away?.drawn || 0}</TableCell>
                        <TableCell align="center">{standing.away?.lost || 0}</TableCell>
                        <TableCell align="center">{standing.away?.goalsFor || 0}</TableCell>
                        <TableCell align="center">{standing.away?.goalsAgainst || 0}</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                          {awayPts}
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Grid>
    </Grid>
  );

  const renderStatistics = () => (
    <Grid container spacing={2}>
      {standings.slice(0, 5).map((standing, index) => (
        <Grid item xs={12} md={6} lg={4} key={standing._id}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4" sx={{ mr: 2 }}>
                  {index + 1}
                </Typography>
                <Box>
                  <Typography variant="h6">{standing.team?.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {standing.points} points
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Win Rate
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={standing.played > 0 ? (standing.won / standing.played) * 100 : 0}
                  sx={{ height: 8, borderRadius: 1 }}
                />
                <Typography variant="caption">
                  {standing.played > 0 ? ((standing.won / standing.played) * 100).toFixed(1) : 0}%
                </Typography>
              </Box>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Clean Sheets
                  </Typography>
                  <Typography variant="body2">{standing.cleanSheets || 0}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Current Streak
                  </Typography>
                  <Typography variant="body2">
                    {standing.currentStreak?.count || 0}{standing.currentStreak?.type || ''}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  if (!divisionId) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="info">
          No division assigned. Standings are not available.
        </Alert>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">League Standings</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={(e) => setExportAnchor(e.currentTarget)}
          >
            Export
          </Button>
          <PermissionGate permission="standing:recalculate">
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRecalculate}
              disabled={loading}
            >
              Recalculate
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ mb: 2 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab label="Overall" />
          <Tab label="Home/Away" />
          <Tab label="Statistics" />
        </Tabs>
      </Paper>

      {activeTab === 0 && renderOverallTable()}
      {activeTab === 1 && renderHomeAwayTable()}
      {activeTab === 2 && renderStatistics()}

      {standings.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">
            No standings data available
          </Typography>
        </Box>
      )}

      {/* Export Menu */}
      <Menu
        anchorEl={exportAnchor}
        open={Boolean(exportAnchor)}
        onClose={() => setExportAnchor(null)}
      >
        <MenuItem onClick={() => handleExport('json')}>Export as JSON</MenuItem>
        <MenuItem onClick={() => handleExport('csv')}>Export as CSV</MenuItem>
        <MenuItem onClick={() => handleExport('pdf')}>Export as PDF</MenuItem>
        <MenuItem onClick={() => handleExport('detailed')}>Export Detailed JSON</MenuItem>
      </Menu>

      {/* Legend */}
      <Paper sx={{ mt: 2, p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Legend: P=Played, W=Won, D=Drawn, L=Lost, GF=Goals For, GA=Goals Against, GD=Goal Difference, Pts=Points
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 16, height: 16, bgcolor: '#4caf50' }} />
            <Typography variant="caption">Champions League</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 16, height: 16, bgcolor: '#2196f3' }} />
            <Typography variant="caption">Europa League</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 16, height: 16, bgcolor: '#f44336' }} />
            <Typography variant="caption">Relegation</Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default StandingsTable;
