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
import { CalendarMonth as CalendarIcon, ChevronRight as ChevronRightIcon } from '@mui/icons-material';
import axios from 'axios';
import { format } from 'date-fns';

const ViewerUpcomingFixtures = () => {
  const navigate = useNavigate();
  const [fixtures, setFixtures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUpcomingFixtures = async () => {
      try {
        const response = await axios.get('/api/v1/fixtures', {
          params: {
            status: 'scheduled',
            limit: 5
          }
        });
        setFixtures(response.data.fixtures || []);
      } catch (error) {
        console.error('Error fetching upcoming fixtures:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUpcomingFixtures();
  }, []);

  if (loading) {
    return (
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CalendarIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6">Upcoming Fixtures</Typography>
          </Box>
          <Button
            size="small"
            endIcon={<ChevronRightIcon />}
            onClick={() => navigate('/fixtures')}
          >
            View All
          </Button>
        </Box>

        {fixtures.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No upcoming fixtures scheduled.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Home Team</TableCell>
                  <TableCell align="center">VS</TableCell>
                  <TableCell>Away Team</TableCell>
                  <TableCell>Venue</TableCell>
                  <TableCell>League</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fixtures.slice(0, 5).map((fixture) => (
                  <TableRow key={fixture._id} hover>
                    <TableCell>
                      {format(new Date(fixture.scheduledDate), 'MMM dd, yyyy HH:mm')}
                    </TableCell>
                    <TableCell>{fixture.homeTeam?.name || 'TBD'}</TableCell>
                    <TableCell align="center">
                      <Chip label="VS" size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>{fixture.awayTeam?.name || 'TBD'}</TableCell>
                    <TableCell>{fixture.venue || '-'}</TableCell>
                    <TableCell>
                      <Chip label={fixture.league?.name || 'N/A'} size="small" color="primary" variant="outlined" />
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

export default ViewerUpcomingFixtures;
