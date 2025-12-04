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
  Alert
} from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import api from '../../services/api';

const StandingsTable = () => {
  const { divisionId } = useParams();
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStandings();
  }, [divisionId]);

  const fetchStandings = async () => {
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

  if (loading) return <Typography>Loading...</Typography>;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Standings</Typography>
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

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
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
              <TableCell align="center">Form</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {standings.map((standing) => (
              <TableRow key={standing._id} hover>
                <TableCell>{standing.position}</TableCell>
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

      {standings.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">
            No standings data available
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default StandingsTable;
