import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { History as HistoryIcon, ChevronRight as ChevronRightIcon } from '@mui/icons-material';
import axios from 'axios';
import { format } from 'date-fns';

const ViewerRecentMatches = () => {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentMatches = async () => {
      try {
        const response = await axios.get('/api/v1/fixtures', {
          params: {
            status: 'completed',
            limit: 10,
            sort: '-scheduledDate'
          }
        });
        setMatches(response.data.fixtures || []);
      } catch (error) {
        console.error('Error fetching recent matches:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentMatches();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <HistoryIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6">Recent Matches</Typography>
          </Box>
          <Button
            size="small"
            endIcon={<ChevronRightIcon />}
            onClick={() => navigate('/fixtures')}
          >
            View All Fixtures
          </Button>
        </Box>

        {matches.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No recent matches available.
          </Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Home Team</TableCell>
                  <TableCell align="center">Score</TableCell>
                  <TableCell>Away Team</TableCell>
                  <TableCell>League</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {matches.map((match) => (
                  <TableRow key={match._id} hover>
                    <TableCell>
                      {format(new Date(match.scheduledDate), 'MMM dd, yyyy')}
                    </TableCell>
                    <TableCell>
                      <strong>{match.homeTeam?.name || 'TBD'}</strong>
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
                        <Chip
                          label={match.result?.homeScore ?? '-'}
                          size="small"
                          color="primary"
                        />
                        <Typography variant="body2">-</Typography>
                        <Chip
                          label={match.result?.awayScore ?? '-'}
                          size="small"
                          color="secondary"
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <strong>{match.awayTeam?.name || 'TBD'}</strong>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={match.league?.name || 'N/A'}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={match.status}
                        size="small"
                        color={match.status === 'completed' ? 'success' : 'default'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default ViewerRecentMatches;
