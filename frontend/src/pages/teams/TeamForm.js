import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
  Divider
} from '@mui/material';
import { Save as SaveIcon, Cancel as CancelIcon } from '@mui/icons-material';
import api from '../../services/api';

const TeamForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    shortName: '',
    league: '',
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
    isActive: true
  });

  const [leagues, setLeagues] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLeagues();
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

  const fetchTeam = async () => {
    try {
      const response = await api.get(`/teams/${id}`);
      const team = response.data.data;
      setFormData({
        ...team,
        league: team.league?._id || '',
        division: team.division?._id || '',
        season: team.season?._id || ''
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

    try {
      if (isEdit) {
        await api.put(`/teams/${id}`, formData);
      } else {
        await api.post('/teams', formData);
      }
      navigate('/teams');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save team');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'Edit Team' : 'Create Team'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Basic Information
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Team Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Short Name"
                name="shortName"
                value={formData.shortName}
                onChange={handleChange}
                inputProps={{ maxLength: 10 }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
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

            <Grid item xs={12} md={4}>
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

            <Grid item xs={12} md={4}>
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

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
              />
            </Grid>

            {/* Team Colors */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Team Colors
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Primary Color"
                value={formData.colors.primary}
                onChange={(e) => handleNestedChange('colors', 'primary', e.target.value)}
                placeholder="#000000"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Secondary Color"
                value={formData.colors.secondary}
                onChange={(e) => handleNestedChange('colors', 'secondary', e.target.value)}
                placeholder="#FFFFFF"
              />
            </Grid>

            {/* Home Venue */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Home Venue
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Venue Name"
                value={formData.homeVenue.name}
                onChange={(e) => handleNestedChange('homeVenue', 'name', e.target.value)}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Capacity"
                value={formData.homeVenue.capacity}
                onChange={(e) => handleNestedChange('homeVenue', 'capacity', e.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Venue Address"
                value={formData.homeVenue.address}
                onChange={(e) => handleNestedChange('homeVenue', 'address', e.target.value)}
              />
            </Grid>

            {/* Contact Information */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Contact Information
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Email"
                name="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Phone"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Website"
                name="website"
                value={formData.website}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} md={6}>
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

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={handleChange}
                    name="isActive"
                  />
                }
                label="Active Team"
              />
            </Grid>

            {/* Actions */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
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
                >
                  {loading ? 'Saving...' : 'Save Team'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default TeamForm;
