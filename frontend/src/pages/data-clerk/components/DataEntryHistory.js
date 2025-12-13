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
  Paper,
  Chip
} from '@mui/material';
import axios from 'axios';
import { format } from 'date-fns';

const DataEntryHistory = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/data-clerk/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      live: 'error',
      completed: 'success',
      scheduled: 'primary',
      postponed: 'warning'
    };
    return colors[status] || 'default';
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
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Data Entry History
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Recent matches where you entered data
          </Typography>

          {history.length === 0 ? (
            <Alert severity="info">No data entry history available</Alert>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Match</TableCell>
                    <TableCell>League</TableCell>
                    <TableCell align="center">Score</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Last Updated</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {history.map((fixture) => (
                    <TableRow key={fixture._id}>
                      <TableCell>
                        {format(new Date(fixture.scheduledDate), 'PP')}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {fixture.homeTeam?.name} vs {fixture.awayTeam?.name}
                        </Typography>
                      </TableCell>
                      <TableCell>{fixture.league?.name}</TableCell>
                      <TableCell align="center">
                        <Typography variant="body1" fontWeight={600}>
                          {fixture.result?.homeScore || 0} - {fixture.result?.awayScore || 0}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={fixture.status.toUpperCase()}
                          color={getStatusColor(fixture.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {fixture.dataEnteredAt
                          ? format(new Date(fixture.dataEnteredAt), 'PPp')
                          : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default DataEntryHistory;
