import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Edit as EditIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3';
import axios from 'axios';

const MatchScheduling = ({ leagueId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fixtures, setFixtures] = useState([]);
  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false);
  const [selectedFixture, setSelectedFixture] = useState(null);
  const [newDate, setNewDate] = useState(null);
  const [reason, setReason] = useState('');
  const [venue, setVenue] = useState('');

  useEffect(() => {
    fetchFixtures();
  }, [leagueId]);

  const fetchFixtures = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/fixtures?league=${leagueId}&status=scheduled,postponed`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFixtures(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch fixtures');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReschedule = (fixture) => {
    setSelectedFixture(fixture);
    setNewDate(new Date(fixture.scheduledDate));
    setVenue(fixture.venue || '');
    setReason('');
    setRescheduleDialogOpen(true);
  };

  const handleReschedule = async () => {
    if (!newDate || !reason) {
      setError('Please provide both new date and reason');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `/api/league-manager/fixtures/${selectedFixture._id}/reschedule`,
        {
          newDate: newDate.toISOString(),
          reason,
          venue: venue || undefined
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Fixture rescheduled successfully');
      setRescheduleDialogOpen(false);
      fetchFixtures();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reschedule fixture');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'primary';
      case 'postponed': return 'warning';
      case 'completed': return 'success';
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
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Match Scheduling & Rescheduling
          </Typography>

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

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Match</TableCell>
                  <TableCell>Date & Time</TableCell>
                  <TableCell>Venue</TableCell>
                  <TableCell>Division</TableCell>
                  <TableCell>Referee</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fixtures.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No fixtures found
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  fixtures.map((fixture) => (
                    <TableRow key={fixture._id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {fixture.homeTeam?.name} vs {fixture.awayTeam?.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {new Date(fixture.scheduledDate).toLocaleString()}
                      </TableCell>
                      <TableCell>{fixture.venue || 'TBD'}</TableCell>
                      <TableCell>{fixture.division?.name || 'N/A'}</TableCell>
                      <TableCell>
                        {fixture.referee?.name || (
                          <Chip label="No Referee" size="small" color="error" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={fixture.status}
                          size="small"
                          color={getStatusColor(fixture.status)}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Reschedule">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenReschedule(fixture)}
                          >
                            <ScheduleIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Reschedule Dialog */}
      <Dialog
        open={rescheduleDialogOpen}
        onClose={() => setRescheduleDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Reschedule Fixture</DialogTitle>
        <DialogContent>
          {selectedFixture && (
            <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Typography variant="body2" color="text.secondary">
                {selectedFixture.homeTeam?.name} vs {selectedFixture.awayTeam?.name}
              </Typography>

              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DateTimePicker
                  label="New Date & Time"
                  value={newDate}
                  onChange={setNewDate}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>

              <TextField
                fullWidth
                label="Venue (Optional)"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />

              <TextField
                fullWidth
                label="Reason for Rescheduling"
                multiline
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRescheduleDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleReschedule}
            variant="contained"
            disabled={!newDate || !reason}
          >
            Reschedule
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MatchScheduling;
