import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Grid,
  Chip,
  TextField,
  InputAdornment,
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  SportsSoccer as SoccerIcon
} from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import { ROLES } from '../../utils/permissions';
import api from '../../services/api';

const LeagueList = () => {
  const navigate = useNavigate();
  const [leagues, setLeagues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchLeagues();
  }, []);

  const fetchLeagues = async () => {
    try {
      setLoading(true);
      const response = await api.get('/leagues');
      setLeagues(response.data.data);
    } catch (err) {
      setError('Failed to fetch leagues');
    } finally {
      setLoading(false);
    }
  };

  const filteredLeagues = leagues.filter(league =>
    league.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    league.country?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Leagues</Typography>
        <PermissionGate minRole={ROLES.SUPERADMIN}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/leagues/create')}
          >
            Create League
          </Button>
        </PermissionGate>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TextField
        fullWidth
        placeholder="Search leagues..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          )
        }}
      />

      {loading ? (
        <Typography>Loading...</Typography>
      ) : (
        <Grid container spacing={3}>
          {filteredLeagues.map((league) => (
            <Grid item xs={12} sm={6} md={4} key={league._id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <SoccerIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6">{league.name}</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {league.country}
                  </Typography>
                  {league.description && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {league.description.substring(0, 100)}
                      {league.description.length > 100 && '...'}
                    </Typography>
                  )}
                  <Box sx={{ mt: 2 }}>
                    <Chip
                      label={league.isActive ? 'Active' : 'Inactive'}
                      color={league.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    onClick={() => navigate(`/leagues/${league._id}`)}
                  >
                    View Details
                  </Button>
                  <PermissionGate permission="league:update">
                    <Button
                      size="small"
                      onClick={() => navigate(`/leagues/${league._id}/edit`)}
                    >
                      Edit
                    </Button>
                  </PermissionGate>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {!loading && filteredLeagues.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">
            No leagues found
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default LeagueList;
