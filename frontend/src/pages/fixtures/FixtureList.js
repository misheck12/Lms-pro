import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  SportsSoccer as SoccerIcon
} from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import api from '../../services/api';

const FixtureList = () => {
  const navigate = useNavigate();
  const [fixtures, setFixtures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchFixtures();
  }, [statusFilter]);

  const fetchFixtures = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      
      const response = await api.get('/fixtures', { params });
      setFixtures(response.data.data);
    } catch (err) {
      console.error('Failed to fetch fixtures');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'primary',
      live: 'success',
      completed: 'default',
      postponed: 'warning',
      cancelled: 'error'
    };
    return colors[status] || 'default';
  };

  const filteredFixtures = fixtures.filter(fixture =>
    fixture.homeTeam?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    fixture.awayTeam?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Fixtures</Typography>
        <PermissionGate permission="fixture:create">
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/fixtures/create')}
          >
            Schedule Match
          </Button>
        </PermissionGate>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search fixtures..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            )
          }}
        />
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            label="Status"
          >
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="scheduled">Scheduled</MenuItem>
            <MenuItem value="live">Live</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="postponed">Postponed</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Typography>Loading...</Typography>
      ) : (
        <Grid container spacing={2}>
          {filteredFixtures.map((fixture) => (
            <Grid item xs={12} key={fixture._id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ flex: 1, textAlign: 'right', pr: 2 }}>
                      <Typography variant="h6">{fixture.homeTeam?.name}</Typography>
                    </Box>
                    
                    <Box sx={{ textAlign: 'center', minWidth: 120 }}>
                      {fixture.status === 'completed' ? (
                        <Typography variant="h4">
                          {fixture.result.homeScore} - {fixture.result.awayScore}
                        </Typography>
                      ) : (
                        <>
                          <SoccerIcon sx={{ fontSize: 40, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            {new Date(fixture.scheduledDate).toLocaleString()}
                          </Typography>
                        </>
                      )}
                      <Chip
                        label={fixture.status}
                        color={getStatusColor(fixture.status)}
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    </Box>
                    
                    <Box sx={{ flex: 1, pl: 2 }}>
                      <Typography variant="h6">{fixture.awayTeam?.name}</Typography>
                    </Box>
                  </Box>
                  
                  {fixture.venue && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: 'center' }}>
                      {fixture.venue.name}
                    </Typography>
                  )}
                  
                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center', gap: 1 }}>
                    <PermissionGate permission="result:enter">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/fixtures/${fixture._id}/result`)}
                      >
                        {fixture.status === 'completed' ? 'View Result' : 'Enter Result'}
                      </Button>
                    </PermissionGate>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {!loading && filteredFixtures.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">
            No fixtures found
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default FixtureList;
