import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  CircularProgress
} from '@mui/material';
import {
  CheckCircle as ClaimIcon,
  Cancel as UnclaimIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon
} from '@mui/icons-material';
import api from '../../services/api';

const AvailableFixtures = () => {
  const [fixtures, setFixtures] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filters, setFilters] = useState({
    divisionId: '',
    startDate: '',
    endDate: ''
  });
  const [claimDialog, setClaimDialog] = useState(false);
  const [unclaimDialog, setUnclaimDialog] = useState(false);
  const [selectedFixture, setSelectedFixture] = useState(null);
  const [unclaimReason, setUnclaimReason] = useState('');

  useEffect(() => {
    fetchDivisions();
    fetchAvailableFixtures();
  }, []);

  const fetchDivisions = async () => {
    try {
      const response = await api.get('/divisions');
      setDivisions(response.data.data);
    } catch (err) {
      console.error('Failed to load divisions');
    }
  };

  const fetchAvailableFixtures = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.divisionId) params.append('divisionId', filters.divisionId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await api.get(`/referees/available-fixtures?${params}`);
      setFixtures(response.data.data);
      setError('');
    } catch (err) {
      setError('Failed to load available fixtures');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimFixture = async () => {
    try {
      await api.post(`/referees/fixtures/${selectedFixture._id}/claim`);
      setSuccess('Fixture claimed successfully!');
      setClaimDialog(false);
      setSelectedFixture(null);
      fetchAvailableFixtures();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to claim fixture');
      setClaimDialog(false);
    }
  };

  const handleUnclaimFixture = async () => {
    try {
      await api.post(`/referees/fixtures/${selectedFixture._id}/unclaim`, {
        reason: unclaimReason
      });
      setSuccess('Fixture unclaimed successfully');
      setUnclaimDialog(false);
      setSelectedFixture(null);
      setUnclaimReason('');
      fetchAvailableFixtures();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to unclaim fixture');
      setUnclaimDialog(false);
    }
  };

  const openClaimDialog = (fixture) => {
    setSelectedFixture(fixture);
    setClaimDialog(true);
  };

  const openUnclaimDialog = (fixture) => {
    setSelectedFixture(fixture);
    setUnclaimDialog(true);
  };

  const getEligibilityColor = (eligibility) => {
    if (!eligibility) return 'default';
    return eligibility.eligible ? 'success' : 'error';
  };

  const getEligibilityText = (eligibility) => {
    if (!eligibility) return 'Unknown';
    return eligibility.eligible ? 'Eligible' : eligibility.reason;
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Available Fixtures</Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchAvailableFixtures}
        >
          Refresh
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <FilterIcon sx={{ mr: 1 }} />
            <Typography variant="h6">Filters</Typography>
          </Box>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Division</InputLabel>
                <Select
                  value={filters.divisionId}
                  onChange={(e) => setFilters({ ...filters, divisionId: e.target.value })}
                  label="Division"
                >
                  <MenuItem value="">All Divisions</MenuItem>
                  {divisions.map((division) => (
                    <MenuItem key={division._id} value={division._id}>
                      {division.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="date"
                label="Start Date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                type="date"
                label="End Date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="contained"
                onClick={fetchAvailableFixtures}
                sx={{ height: '56px' }}
              >
                Apply Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Fixtures Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date & Time</TableCell>
                <TableCell>Match</TableCell>
                <TableCell>Division</TableCell>
                <TableCell>Venue</TableCell>
                <TableCell>Eligibility</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {fixtures.map((fixture) => (
                <TableRow key={fixture._id}>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(fixture.scheduledDate).toLocaleDateString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(fixture.scheduledDate).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2">
                        {fixture.homeTeam?.name} vs {fixture.awayTeam?.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={fixture.division?.name}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {fixture.venue?.name || 'TBD'}
                    </Typography>
                    {fixture.venue?.city && (
                      <Typography variant="caption" color="text.secondary">
                        {fixture.venue.city}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getEligibilityText(fixture.eligibility)}
                      color={getEligibilityColor(fixture.eligibility)}
                      size="small"
                      icon={fixture.eligibility?.eligible ? <ClaimIcon /> : <InfoIcon />}
                    />
                  </TableCell>
                  <TableCell align="center">
                    {fixture.eligibility?.eligible ? (
                      <Button
                        variant="contained"
                        color="primary"
                        size="small"
                        startIcon={<ClaimIcon />}
                        onClick={() => openClaimDialog(fixture)}
                      >
                        Claim
                      </Button>
                    ) : (
                      <Tooltip title={fixture.eligibility?.reason || 'Not eligible'}>
                        <span>
                          <Button
                            variant="outlined"
                            size="small"
                            disabled
                          >
                            Not Eligible
                          </Button>
                        </span>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {fixtures.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography color="text.secondary" sx={{ py: 4 }}>
                      No available fixtures found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Claim Confirmation Dialog */}
      <Dialog open={claimDialog} onClose={() => setClaimDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Claim Fixture</DialogTitle>
        <DialogContent>
          {selectedFixture && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body1" gutterBottom>
                Are you sure you want to claim this fixture?
              </Typography>
              <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Match
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {selectedFixture.homeTeam?.name} vs {selectedFixture.awayTeam?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Date & Time
                </Typography>
                <Typography variant="body1">
                  {new Date(selectedFixture.scheduledDate).toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Venue
                </Typography>
                <Typography variant="body1">
                  {selectedFixture.venue?.name || 'TBD'}
                </Typography>
              </Box>
              <Alert severity="info" sx={{ mt: 2 }}>
                Once claimed, you will be assigned as the referee for this match. You can unclaim up to 48 hours before the match.
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClaimDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleClaimFixture} startIcon={<ClaimIcon />}>
            Confirm Claim
          </Button>
        </DialogActions>
      </Dialog>

      {/* Unclaim Dialog */}
      <Dialog open={unclaimDialog} onClose={() => setUnclaimDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Unclaim Fixture</DialogTitle>
        <DialogContent>
          {selectedFixture && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body1" gutterBottom>
                Please provide a reason for unclaiming this fixture:
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Reason"
                value={unclaimReason}
                onChange={(e) => setUnclaimReason(e.target.value)}
                sx={{ mt: 2 }}
                required
              />
              <Alert severity="warning" sx={{ mt: 2 }}>
                You can only unclaim fixtures at least 48 hours before the match time.
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUnclaimDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleUnclaimFixture}
            startIcon={<UnclaimIcon />}
            disabled={!unclaimReason.trim()}
          >
            Unclaim
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AvailableFixtures;
