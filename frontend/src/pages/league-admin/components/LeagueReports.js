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
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
import {
  Download as DownloadIcon,
  Assessment as ReportIcon
} from '@mui/icons-material';
import axios from 'axios';

const LeagueReports = ({ leagueId }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reportType, setReportType] = useState('overview');
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    if (reportType) {
      fetchReport();
    }
  }, [leagueId, reportType]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `/api/league-admin/${leagueId}/reports?reportType=${reportType}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReportData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch report');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!reportData) return;
    
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `league-report-${reportType}-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderOverviewReport = () => {
    if (!reportData?.data) return null;

    return (
      <Grid container spacing={3}>
        {/* Top Standings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Top 5 Teams
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Pos</TableCell>
                      <TableCell>Team</TableCell>
                      <TableCell align="right">Pts</TableCell>
                      <TableCell align="right">GD</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportData.data.standings?.map((standing, index) => (
                      <TableRow key={standing._id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{standing.team?.name}</TableCell>
                        <TableCell align="right">{standing.points}</TableCell>
                        <TableCell align="right">{standing.goalDifference}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Scorers */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Top 5 Scorers
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Rank</TableCell>
                      <TableCell>Player ID</TableCell>
                      <TableCell align="right">Goals</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reportData.data.topScorers?.map((scorer, index) => (
                      <TableRow key={scorer._id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{scorer._id}</TableCell>
                        <TableCell align="right">{scorer.goals}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Match Statistics */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Match Statistics
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h3" fontWeight={700} color="primary">
                      {reportData.data.matchStats?.totalMatches || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Matches
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h3" fontWeight={700} color="success.main">
                      {reportData.data.matchStats?.totalGoals || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Goals
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h3" fontWeight={700} color="info.main">
                      {reportData.data.matchStats?.avgGoalsPerMatch?.toFixed(2) || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Goals/Match
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  const renderAttendanceReport = () => {
    if (!reportData?.data) return null;

    return (
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Total Attendance
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {reportData.data.totalAttendance?.toLocaleString() || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Average Attendance
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {Math.round(reportData.data.avgAttendance || 0).toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Max Attendance
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {reportData.data.maxAttendance?.toLocaleString() || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Matches Tracked
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {reportData.data.matches || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  const renderDisciplinaryReport = () => {
    if (!reportData?.data) return null;

    return (
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <Card sx={{ bgcolor: 'warning.light' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Yellow Cards
              </Typography>
              <Typography variant="h2" fontWeight={700}>
                {reportData.data.yellowCards || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card sx={{ bgcolor: 'error.light' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Red Cards
              </Typography>
              <Typography variant="h2" fontWeight={700}>
                {reportData.data.redCards || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={600}>
              Reports & Analytics
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>Report Type</InputLabel>
                <Select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  label="Report Type"
                >
                  <MenuItem value="overview">Overview</MenuItem>
                  <MenuItem value="attendance">Attendance</MenuItem>
                  <MenuItem value="disciplinary">Disciplinary</MenuItem>
                </Select>
              </FormControl>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={handleExport}
                disabled={!reportData}
              >
                Export
              </Button>
            </Box>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {reportData && (
            <Box sx={{ mb: 2 }}>
              <Chip
                icon={<ReportIcon />}
                label={`Generated: ${new Date(reportData.generatedAt).toLocaleString()}`}
                size="small"
              />
            </Box>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Box>
          {reportType === 'overview' && renderOverviewReport()}
          {reportType === 'attendance' && renderAttendanceReport()}
          {reportType === 'disciplinary' && renderDisciplinaryReport()}
        </Box>
      )}
    </Box>
  );
};

export default LeagueReports;
