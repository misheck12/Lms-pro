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
  Skeleton,
  Paper,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  EmojiEvents as TrophyIcon,
  Public as PublicIcon,
  ArrowForward as ArrowForwardIcon,
  FilterList as FilterListIcon
} from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import { ROLES } from '../../utils/permissions';
import api from '../../services/api';

const LeagueList = ({ onLeagueSelect }) => {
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
    <Box sx={{ flexGrow: 1, py: 3 }}>
      {/* Header Section */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 4, 
          borderRadius: 2, 
          bgcolor: 'primary.main', 
          color: 'primary.contrastText',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Leagues
          </Typography>
          <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
            Manage and view all football leagues in the system
          </Typography>
        </Box>
        <PermissionGate minRole={ROLES.SUPERADMIN}>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<AddIcon />}
            onClick={() => navigate('/leagues/create')}
            sx={{ fontWeight: 'bold', px: 3 }}
          >
            Create League
          </Button>
        </PermissionGate>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Search and Filter Bar */}
      <Paper sx={{ p: 2, mb: 4, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search leagues by name or country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
             <Button startIcon={<FilterListIcon />} color="inherit">
                Filters
             </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Content Grid */}
      {loading ? (
        <Grid container spacing={3}>
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item}>
              <Card sx={{ height: '100%', borderRadius: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
                    <Box sx={{ width: '100%' }}>
                      <Skeleton variant="text" width="80%" height={32} />
                      <Skeleton variant="text" width="40%" />
                    </Box>
                  </Box>
                  <Skeleton variant="rectangular" height={60} sx={{ borderRadius: 1, mb: 2 }} />
                  <Skeleton variant="text" width="60%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : filteredLeagues.length > 0 ? (
        <Grid container spacing={3}>
          {filteredLeagues.map((league) => (
            <Grid item xs={12} sm={6} md={4} key={league._id}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  borderRadius: 2,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box 
                        sx={{ 
                          width: 48, 
                          height: 48, 
                          borderRadius: '50%', 
                          bgcolor: 'primary.light', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          mr: 2,
                          color: 'primary.main'
                        }}
                      >
                        <TrophyIcon />
                      </Box>
                      <Box>
                        <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1.2 }}>
                          {league.name}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                          <PublicIcon sx={{ fontSize: 14, mr: 0.5, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            {league.country}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                    <Chip 
                      label={league.isActive ? 'Active' : 'Inactive'} 
                      color={league.isActive ? 'success' : 'default'}
                      size="small"
                      variant={league.isActive ? 'filled' : 'outlined'}
                    />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ 
                    mb: 2, 
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    height: 40
                  }}>
                    {league.description || 'No description available for this league.'}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip label={`${league.settings?.maxTeamsPerDivision || 0} Teams Max`} size="small" sx={{ bgcolor: 'background.default' }} />
                    <Chip label="3 pts Win" size="small" sx={{ bgcolor: 'background.default' }} />
                  </Box>
                </CardContent>
                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button 
                    fullWidth 
                    variant="outlined" 
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => onLeagueSelect ? onLeagueSelect(league._id) : navigate(`/leagues/${league._id}`)}
                  >
                    View Details
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <TrophyIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No leagues found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Try adjusting your search or create a new league.
          </Typography>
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
      )}
    </Box>
  );
};

export default LeagueList;
