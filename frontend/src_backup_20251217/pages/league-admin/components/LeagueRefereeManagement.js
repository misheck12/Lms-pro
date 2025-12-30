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
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  Checkbox,
  ListItemText
} from '@mui/material';
import {
  PersonAdd as AddIcon,
  Star as StarIcon
} from '@mui/icons-material';
import axios from 'axios';

const LeagueRefereeManagement = ({ leagueId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [referees, setReferees] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [allReferees, setAllReferees] = useState([]);
  const [selectedReferee, setSelectedReferee] = useState('');
  const [selectedDivisions, setSelectedDivisions] = useState([]);

  useEffect(() => {
    fetchReferees();
    fetchDivisions();
    fetchAllReferees();
  }, [leagueId]);

  const fetchReferees = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/league-admin/${leagueId}/referees`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReferees(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch referees');
    } finally {
      setLoading(false);
    }
  };

  const fetchDivisions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/divisions?league=${leagueId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDivisions(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch divisions:', err);
    }
  };

  const fetchAllReferees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/users?role=30', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllReferees(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch all referees:', err);
    }
  };

  const handleAssignReferee = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `/api/league-admin/${leagueId}/referees/assign`,
        {
          refereeId: selectedReferee,
          divisions: selectedDivisions
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setSuccess('Referee assigned successfully');
      setAssignDialogOpen(false);
      setSelectedReferee('');
      setSelectedDivisions([]);
      fetchReferees();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to assign referee');
    }
  };

  const getRatingStars = (rating) => {
    return Array(5).fill(0).map((_, i) => (
      <StarIcon
        key={i}
        fontSize="small"
        sx={{ color: i < rating ? 'gold' : 'lightgray' }}
      />
    ));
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
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight={600}>
              Referee Management
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setAssignDialogOpen(true)}
            >
              Assign Referee
            </Button>
          </Box>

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
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>License</TableCell>
                  <TableCell>Rating</TableCell>
                  <TableCell>Assignments</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {referees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No referees assigned to this league
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  referees.map((referee) => (
                    <TableRow key={referee._id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {referee.user?.name}
                        </Typography>
                      </TableCell>
                      <TableCell>{referee.user?.email}</TableCell>
                      <TableCell>
                        {referee.licenseInfo?.licenseNumber ? (
                          <Box>
                            <Typography variant="body2">
                              {referee.licenseInfo.licenseNumber}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Level: {referee.licenseInfo.level}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            No license
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {getRatingStars(Math.round(referee.performanceStats?.averageRating || 0))}
                          <Typography variant="caption" sx={{ ml: 1 }}>
                            ({referee.performanceStats?.averageRating?.toFixed(1) || 'N/A'})
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {referee.assignments?.total || 0} total
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {referee.assignments?.completed || 0} completed
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={referee.user?.isActive ? 'Active' : 'Inactive'}
                          size="small"
                          color={referee.user?.isActive ? 'success' : 'default'}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Assign Referee Dialog */}
      <Dialog open={assignDialogOpen} onClose={() => setAssignDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Assign Referee to League</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Select Referee</InputLabel>
              <Select
                value={selectedReferee}
                onChange={(e) => setSelectedReferee(e.target.value)}
                label="Select Referee"
              >
                {allReferees.map((referee) => (
                  <MenuItem key={referee._id} value={referee._id}>
                    {referee.name} ({referee.email})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Assign to Divisions (Optional)</InputLabel>
              <Select
                multiple
                value={selectedDivisions}
                onChange={(e) => setSelectedDivisions(e.target.value)}
                input={<OutlinedInput label="Assign to Divisions (Optional)" />}
                renderValue={(selected) => 
                  divisions
                    .filter(d => selected.includes(d._id))
                    .map(d => d.name)
                    .join(', ')
                }
              >
                {divisions.map((division) => (
                  <MenuItem key={division._id} value={division._id}>
                    <Checkbox checked={selectedDivisions.indexOf(division._id) > -1} />
                    <ListItemText primary={division.name} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleAssignReferee}
            variant="contained"
            disabled={!selectedReferee}
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeagueRefereeManagement;
