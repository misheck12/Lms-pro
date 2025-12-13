import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  Chip,
  Grid
} from '@mui/material';
import {
  Place as PlaceIcon
} from '@mui/icons-material';
import axios from 'axios';

const VenueManagement = ({ leagueId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [venues, setVenues] = useState([]);
  const [teamVenues, setTeamVenues] = useState([]);

  useEffect(() => {
    fetchVenues();
  }, [leagueId]);

  const fetchVenues = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/league-manager/${leagueId}/venues`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVenues(response.data.data.venues);
      setTeamVenues(response.data.data.teamVenues);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch venues');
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
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Venue Usage
              </Typography>
              <List>
                {venues.map((venue, index) => (
                  <ListItem key={index}>
                    <PlaceIcon sx={{ mr: 2 }} color="primary" />
                    <ListItemText
                      primary={venue.name || 'Unnamed Venue'}
                      secondary={`${venue.fixtureCount} fixtures`}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Team Home Venues
              </Typography>
              <List>
                {teamVenues.map((team) => (
                  <ListItem key={team._id}>
                    <ListItemText
                      primary={team.name}
                      secondary={team.homeVenue || 'No home venue set'}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default VenueManagement;
