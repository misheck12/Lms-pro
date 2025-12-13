import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Alert,
  Divider,
  Stack,
  InputAdornment
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  ArrowBack as ArrowBackIcon,
  Groups as TeamIcon,
  Stadium as StadiumIcon,
  ContactPhone as ContactIcon,
  Palette as ColorIcon,
  EmojiEvents as TrophyIcon
} from '@mui/icons-material';
import api from '../../services/api';

const TeamForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    shortName: '',
    league: location.state?.leagueId || '',
    division: '',
    season: '',
    description: '',
    foundedYear: '',
    contactEmail: '',
    contactPhone: '',
    website: '',
    homeVenue: {
      name: '',
      address: '',
      capacity: ''
    },
    colors: {
      primary: '',
      secondary: ''
    },
    manager: '',
    isActive: true
  });

  const [leagues, setLeagues] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLeagues();
    fetchManagers();
    if (isEdit) {
      fetchTeam();
    }
  }, [id]);

  useEffect(() => {
    if (formData.league) {
      fetchSeasons(formData.league);
    }
  }, [formData.league]);

  useEffect(() => {
    if (formData.season) {
      fetchDivisions(formData.season);
    }
  }, [formData.season]);

  const fetchLeagues = async () => {
    try {
      const response = await api.get('/leagues?isActive=true');
      setLeagues(response.data.data);
    } catch (err) {
      console.error('Failed to fetch leagues');
    }
  };

  const fetchSeasons = async (leagueId) => {
    try {
      const response = await api.get(`/leagues/${leagueId}/seasons?status=active`);
      setSeasons(response.data.data);
    } catch (err) {
      console.error('Failed to fetch seasons');
    }
  };

  const fetchDivisions = async (seasonId) => {
    try {
      const response = await api.get(`/seasons/${seasonId}/divisions`);
      setDivisions(response.data.data);
    } catch (err) {
      console.error('Failed to fetch divisions');
    }
  };

  const fetchManagers = async () => {
    try {
      const response = await api.get('/superadmin/users?role=40');
      setManagers(response.data.data);
    } catch (err) {
      console.error('Failed to fetch managers');
    }
  };

  const fetchTeam = async () => {
    try {
      const response = await api.get(`/teams/${id}`);
      const team = response.data.data;
      setFormData({
        ...team,
        league: team.league?._id || '',
        division: team.division?._id || '',
        season: team.season?._id || '',
        manager: team.manager?._id || ''
      });
    } catch (err) {
      setError('Failed to fetch team');
    }
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData({
      ...formData,
      [parent]: {
        ...formData[parent],
        [field]: value
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const payload = { ...formData };
    if (!payload.division) delete payload.division;
    if (!payload.season) delete payload.season;

    try {
      if (isEdit) {
        await api.put(`/teams/${id}`, payload);
      } else {
        await api.post('/teams', payload);
      }
      navigate('/teams');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save team');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      {/* Header */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 3, 
          background: 'linear-gradient(45deg, #1565c0 30%, #42a5f5 90%)',
          color: 'white',
          borderRadius: 2
        }}
      >
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate('/teams')}
          sx={{ color: 'white', mb: 1, opacity: 0.8, '&:hover': { opacity: 1 } }}
        >
          Back to Teams
        </Button>
        <Typography variant="h4" fontWeight="bold">
          {isEdit ? 'Edit Team' : 'Create New Team'}
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9 }}>
          {isEdit ? 'Update team details and roster' : 'Register a new team for the league'}
        </Typography>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Left Column: Basic Info & Competition */}
          <Grid item xs={12} md={7}>
            <Stack spacing={3}>
              {/* Basic Information */}
              <Paper sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <TeamIcon color="primary" />
                  <Typography variant="h6">Team Identity</Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />
                
                <Grid container spacing={2}>
                  <Grid item xs={12} md={8}>
                    <TextField
                      fullWidth
                      required
                      label="Team Name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Manchester United"
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Short Name"
                      name="shortName"
                      value={formData.shortName}
                      onChange={handleChange}
                      inputProps={{ maxLength: 10 }}
                      placeholder="e.g. MUN"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Brief history or description of the team..."
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Founded Year"
                      name="foundedYear"
                      value={formData.foundedYear}
                      onChange={handleChange}
                      inputProps={{ min: 1800, max: new Date().getFullYear() }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.isActive}
                          onChange={handleChange}
                          name="isActive"
                          color="success"
                        />
                      }
                      label="Active Team"
                      sx={{ mt: 1 }}
                    />
                  </Grid>
                </Grid>
              </Paper>

              {/* Competition Details */}
              <Paper sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <TrophyIcon color="primary" />
                  <Typography variant="h6">Competition Details</Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControl fullWidth required>
                      <InputLabel>League</InputLabel>
                      <Select
                        name="league"
                        value={formData.league}
                        onChange={handleChange}
                        label="League"
                      >
                        {leagues.map((league) => (
                          <MenuItem key={league._id} value={league._id}>
                            {league.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Season</InputLabel>
                      <Select
                        name="season"
                        value={formData.season}
                        onChange={handleChange}
                        label="Season"
                        disabled={!formData.league}
                      >
                        {seasons.map((season) => (
                          <MenuItem key={season._id} value={season._id}>
                            {season.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Division</InputLabel>
                      <Select
                        name="division"
                        value={formData.division}
                        onChange={handleChange}
                        label="Division"
                        disabled={!formData.season}
                      >
                        {divisions.map((division) => (
                          <MenuItem key={division._id} value={division._id}>
                            {division.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </Paper>
            </Stack>
          </Grid>

          {/* Right Column: Venue, Colors, Contact */}
          <Grid item xs={12} md={5}>
            <Stack spacing={3}>
              {/* Home Venue */}
              <Paper sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <StadiumIcon color="primary" />
                  <Typography variant="h6">Home Venue</Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Venue Name"
                      value={formData.homeVenue.name}
                      onChange={(e) => handleNestedChange('homeVenue', 'name', e.target.value)}
                      placeholder="e.g. Old Trafford"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Address"
                      value={formData.homeVenue.address}
                      onChange={(e) => handleNestedChange('homeVenue', 'address', e.target.value)}
                      multiline
                      rows={2}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Capacity"
                      value={formData.homeVenue.capacity}
                      onChange={(e) => handleNestedChange('homeVenue', 'capacity', e.target.value)}
                      InputProps={{
                        endAdornment: <InputAdornment position="end">seats</InputAdornment>,
                      }}
                    />
                  </Grid>
                </Grid>
              </Paper>

              {/* Team Colors */}
              <Paper sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <ColorIcon color="primary" />
                  <Typography variant="h6">Team Colors</Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Primary"
                      value={formData.colors.primary}
                      onChange={(e) => handleNestedChange('colors', 'primary', e.target.value)}
                      placeholder="#FF0000"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Box sx={{ width: 20, height: 20, bgcolor: formData.colors.primary || '#ccc', border: '1px solid #ddd' }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Secondary"
                      value={formData.colors.secondary}
                      onChange={(e) => handleNestedChange('colors', 'secondary', e.target.value)}
                      placeholder="#FFFFFF"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Box sx={{ width: 20, height: 20, bgcolor: formData.colors.secondary || '#ccc', border: '1px solid #ddd' }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                </Grid>
              </Paper>

              {/* Contact Info */}
              <Paper sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <ContactIcon color="primary" />
                  <Typography variant="h6">Management & Contact</Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControl fullWidth required>
                      <InputLabel>Team Manager</InputLabel>
                      <Select
                        name="manager"
                        value={formData.manager}
                        onChange={handleChange}
                        label="Team Manager"
                      >
                        {managers.map((manager) => (
                          <MenuItem key={manager._id} value={manager._id}>
                            {manager.name} ({manager.email})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Email"
                      name="contactEmail"
                      type="email"
                      value={formData.contactEmail}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Phone"
                      name="contactPhone"
                      value={formData.contactPhone}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Website"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      placeholder="https://"
                    />
                  </Grid>
                </Grid>
              </Paper>
            </Stack>
          </Grid>

          {/* Action Buttons */}
          <Grid item xs={12}>
            <Paper sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<CancelIcon />}
                onClick={() => navigate('/teams')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={loading}
                size="large"
              >
                {loading ? 'Saving...' : 'Save Team'}
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default TeamForm;
