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
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid
} from '@mui/material';
import {
  Edit as EditIcon
} from '@mui/icons-material';
import axios from 'axios';

const StandingsManagement = ({ leagueId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [standings, setStandings] = useState([]);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedStanding, setSelectedStanding] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchStandings();
  }, [leagueId]);

  const fetchStandings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/standings?league=${leagueId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStandings(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch standings');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEdit = (standing) => {
    setSelectedStanding(standing);
    setFormData({
      played: standing.played,
      won: standing.won,
      drawn: standing.drawn,
      lost: standing.lost,
      goalsFor: standing.goalsFor,
      goalsAgainst: standing.goalsAgainst,
      points: standing.points,
      deductions: standing.deductions || 0
    });
    setEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `/api/league-manager/standings/${selectedStanding._id}`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Standing updated successfully');
      setEditDialogOpen(false);
      fetchStandings();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update standing');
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
            Standings Management
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Manually adjust standings if needed (use with caution)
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
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Pos</TableCell>
                  <TableCell>Team</TableCell>
                  <TableCell align="center">P</TableCell>
                  <TableCell align="center">W</TableCell>
                  <TableCell align="center">D</TableCell>
                  <TableCell align="center">L</TableCell>
                  <TableCell align="center">GF</TableCell>
                  <TableCell align="center">GA</TableCell>
                  <TableCell align="center">GD</TableCell>
                  <TableCell align="center">Pts</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {standings.map((standing, index) => (
                  <TableRow key={standing._id} hover>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{standing.team?.name}</TableCell>
                    <TableCell align="center">{standing.played}</TableCell>
                    <TableCell align="center">{standing.won}</TableCell>
                    <TableCell align="center">{standing.drawn}</TableCell>
                    <TableCell align="center">{standing.lost}</TableCell>
                    <TableCell align="center">{standing.goalsFor}</TableCell>
                    <TableCell align="center">{standing.goalsAgainst}</TableCell>
                    <TableCell align="center">{standing.goalDifference}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      {standing.points}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit Standing">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenEdit(standing)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Standing</DialogTitle>
        <DialogContent>
          {selectedStanding && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {selectedStanding.team?.name}
              </Typography>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Played"
                    type="number"
                    value={formData.played}
                    onChange={(e) => setFormData({ ...formData, played: parseInt(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Won"
                    type="number"
                    value={formData.won}
                    onChange={(e) => setFormData({ ...formData, won: parseInt(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Drawn"
                    type="number"
                    value={formData.drawn}
                    onChange={(e) => setFormData({ ...formData, drawn: parseInt(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Lost"
                    type="number"
                    value={formData.lost}
                    onChange={(e) => setFormData({ ...formData, lost: parseInt(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Goals For"
                    type="number"
                    value={formData.goalsFor}
                    onChange={(e) => setFormData({ ...formData, goalsFor: parseInt(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Goals Against"
                    type="number"
                    value={formData.goalsAgainst}
                    onChange={(e) => setFormData({ ...formData, goalsAgainst: parseInt(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Points"
                    type="number"
                    value={formData.points}
                    onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Deductions"
                    type="number"
                    value={formData.deductions}
                    onChange={(e) => setFormData({ ...formData, deductions: parseInt(e.target.value) })}
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleUpdate} variant="contained">
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StandingsManagement;
