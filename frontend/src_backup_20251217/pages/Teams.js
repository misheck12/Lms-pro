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
  Alert,
  Paper,
  Avatar,
  Stack,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Groups as TeamIcon,
  Place as PlaceIcon,
  ArrowForward as ArrowForwardIcon,
  EmojiEvents as TrophyIcon
} from '@mui/icons-material';
import PermissionGate from '../components/PermissionGate';
import { ROLES } from '../utils/permissions';
import api from '../services/api';

const Teams = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const response = await api.get('/teams');
      setTeams(response.data.data);
    } catch (err) {
      setError('Failed to fetch teams');
    } finally {
      setLoading(false);
    }
  };

  const filteredTeams = teams.filter(team =>
    team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.shortName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ flexGrow: 1, py: 3 }}>
      {/* Header Section */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 4, 
          borderRadius: 2, 
          background: 'linear-gradient(45deg, #1565c0 30%, #42a5f5 90%)',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Teams
          </Typography>
          <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
            Manage all registered football teams
          </Typography>
        </Box>
        <PermissionGate minRole={ROLES.LEAGUE_MANAGER}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/teams/new')}
            sx={{ 
              bgcolor: 'white', 
              color: 'primary.main',
              fontWeight: 'bold',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' }
            }}
          >
            Create Team
          </Button>
        </PermissionGate>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Search Bar */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search teams by name or short code..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            )
          }}
          size="small"
        />
      </Paper>

      {loading ? (
        <Typography>Loading...</Typography>
      ) : filteredTeams.length > 0 ? (
        <Grid container spacing={3}>
          {filteredTeams.map((team) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={team._id}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar 
                      sx={{ 
                        width: 56, 
                        height: 56, 
                        bgcolor: team.colors?.primary || 'primary.main',
                        color: team.colors?.secondary || 'white',
                        mr: 2,
                        fontSize: '1.2rem',
                        fontWeight: 'bold',
                        border: '2px solid #f5f5f5'
                      }}
                    >
                      {team.shortName?.substring(0, 3) || team.name.substring(0, 2).toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight="bold" noWrap sx={{ maxWidth: 180 }}>
                        {team.name}
                      </Typography>
                      <Chip 
                        label={team.isActive ? 'Active' : 'Inactive'} 
                        color={team.isActive ? 'success' : 'default'} 
                        size="small" 
                        sx={{ height: 20, fontSize: '0.7rem' }}
                      />
                    </Box>
                  </Box>

                  <Stack spacing={1}>
                    {team.league && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                        <TrophyIcon fontSize="small" />
                        <Typography variant="body2" noWrap>
                          {team.league.name}
                        </Typography>
                      </Box>
                    )}
                    {team.homeVenue?.name && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                        <PlaceIcon fontSize="small" />
                        <Typography variant="body2" noWrap>
                          {team.homeVenue.name}
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                </CardContent>
                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button 
                    fullWidth 
                    variant="outlined" 
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => navigate(`/teams/${team._id}/edit`)}
                  >
                    Manage Team
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <TeamIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No teams found
          </Typography>
          <PermissionGate minRole={ROLES.LEAGUE_MANAGER}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/teams/new')}
              sx={{ mt: 2 }}
            >
              Create First Team
            </Button>
          </PermissionGate>
        </Box>
      )}
    </Box>
  );
};

export default Teams;
