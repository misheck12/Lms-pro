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
  Avatar
} from '@mui/material';
import {
  LocalHospital as InjuryIcon
} from '@mui/icons-material';
import axios from 'axios';

const InjuryTracking = ({ teamId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [injuries, setInjuries] = useState([]);

  useEffect(() => {
    fetchInjuries();
  }, [teamId]);

  const fetchInjuries = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/team-manager/${teamId}/injuries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInjuries(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch injuries');
    } finally {
      setLoading(false);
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
            Injury Tracking
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {injuries.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <InjuryIcon sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
              <Typography variant="h6" color="success.main" gutterBottom>
                No Injured Players
              </Typography>
              <Typography variant="body2" color="text.secondary">
                All players are currently fit and available for selection
              </Typography>
            </Box>
          ) : (
            <>
              <Alert severity="warning" sx={{ mb: 2 }}>
                {injuries.length} player{injuries.length > 1 ? 's' : ''} currently injured
              </Alert>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Player</TableCell>
                      <TableCell>Position</TableCell>
                      <TableCell>Jersey</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Statistics</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {injuries.map((player) => (
                      <TableRow key={player._id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ width: 32, height: 32, bgcolor: 'error.main' }}>
                              {player.firstName.charAt(0)}
                            </Avatar>
                            <Typography variant="body2" fontWeight={600}>
                              {player.firstName} {player.lastName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {player.detailedPosition || player.position}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            #{player.jerseyNumber}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label="Injured"
                            size="small"
                            color="error"
                            icon={<InjuryIcon />}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" display="block">
                            {player.stats?.appearances || 0} apps, {player.stats?.goals || 0} goals
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ mt: 3, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
                <Typography variant="body2" fontWeight={600} gutterBottom>
                  Injury Management Notes:
                </Typography>
                <Typography variant="body2" component="ul" sx={{ pl: 2, mb: 0 }}>
                  <li>Update player status in the Roster tab to mark players as injured or recovered</li>
                  <li>Injured players will automatically appear in this list</li>
                  <li>Coordinate with medical staff for accurate injury status updates</li>
                  <li>Consider injury status when planning training sessions and match lineups</li>
                </Typography>
              </Box>
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default InjuryTracking;
