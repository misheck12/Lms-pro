import { useState } from 'react';
import { Box, Card, CardContent, Typography, Button, Grid, FormControl, InputLabel, Select, MenuItem, Alert, CircularProgress } from '@mui/material';
import { Assessment as ReportIcon, Download as DownloadIcon } from '@mui/icons-material';
import axios from 'axios';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';

const ReportsPage = () => {
  const { hasRole } = usePermissions();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reportType, setReportType] = useState('');
  const [reportData, setReportData] = useState(null);

  const getAvailableReports = () => {
    const reports = [];
    if (hasRole(ROLES.SUPERADMIN)) {
      reports.push({ value: 'system-usage', label: 'System Usage Report' });
      reports.push({ value: 'system-financial', label: 'System Financial Report' });
    }
    if (hasRole(ROLES.LEAGUE_ADMIN)) {
      reports.push({ value: 'league-performance', label: 'League Performance' });
      reports.push({ value: 'league-financial', label: 'League Financial' });
    }
    if (hasRole(ROLES.LEAGUE_MANAGER)) {
      reports.push({ value: 'operational', label: 'Operational Efficiency' });
      reports.push({ value: 'attendance', label: 'Attendance Report' });
    }
    if (hasRole(ROLES.TEAM_MANAGER)) {
      reports.push({ value: 'team-performance', label: 'Team Performance' });
    }
    if (hasRole(ROLES.REFEREE)) {
      reports.push({ value: 'referee-history', label: 'Match History' });
    }
    reports.push({ value: 'statistical-summary', label: 'Statistical Summary' });
    return reports;
  };

  const handleGenerate = async () => {
    if (!reportType) return;
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      let url = '';
      
      switch (reportType) {
        case 'system-usage': url = '/api/reports/system/usage'; break;
        case 'system-financial': url = '/api/reports/system/financial'; break;
        case 'referee-history': url = '/api/reports/referee/my-history'; break;
        default: url = '/api/reports/system/usage';
      }

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReportData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!reportData) return;
    const dataStr = JSON.stringify(reportData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `report-${reportType}.json`;
    link.click();
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        Reports & Analytics
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Generate role-specific reports
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Card>
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Report Type</InputLabel>
                <Select value={reportType} onChange={(e) => setReportType(e.target.value)} label="Report Type">
                  {getAvailableReports().map((r) => (
                    <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" startIcon={<ReportIcon />} onClick={handleGenerate} disabled={loading || !reportType} fullWidth>
                {loading ? <CircularProgress size={20} /> : 'Generate Report'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {reportData && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Report Results</Typography>
              <Button startIcon={<DownloadIcon />} onClick={handleExport}>Export</Button>
            </Box>
            <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1, overflow: 'auto' }}>
              <pre>{JSON.stringify(reportData, null, 2)}</pre>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default ReportsPage;