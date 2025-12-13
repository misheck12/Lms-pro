import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Grid,
  Typography,
  Alert,
  Divider,
  InputAdornment,
  Stack
} from '@mui/material';
import {
  Save as SaveIcon,
  Stadium as StadiumIcon,
  Palette as ColorIcon,
  ContactPhone as ContactIcon,
  Groups as TeamIcon
} from '@mui/icons-material';
import api from '../../../services/api';

const TeamSettings = ({ teamId }) => {
  const [formData, setFormData] = useState({
    name: '',
    shortName: '',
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
    }
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (teamId) {
      fetchTeam();
    }
  }, [teamId]);

  const fetchTeam = async () => {
    try {
      const response = await api.get(`/teams/${teamId}`);
      const team = response.data.data;
      setFormData({
        name: team.name || '',
        shortName: team.shortName || '',
        description: team.description || '',
        foundedYear: team.foundedYear || '',
        contactEmail: team.contactEmail || '',
        contactPhone: team.contactPhone || '',
        website: team.website || '',
        homeVenue: {
          name: team.homeVenue?.name || '',
          address: team.homeVenue?.address || '',
          capacity: team.homeVenue?.capacity || ''
        },
        colors: {
          primary: team.colors?.primary || '',
          secondary: team.colors?.secondary || ''
        }
      });
    } catch (err) {
      setError('Failed to fetch team details');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.put(`/teams/${teamId}`, formData);
      setSuccess('Team settings updated successfully');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update team settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3}>
        {/* Basic Info */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <TeamIcon color="primary" />
              <Typography variant="h6">Team Identity</Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            
            <Stack spacing={2}>
              <TextField
                fullWidth
                required
                label="Team Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
              />
              <TextField
                fullWidth
                label="Short Name (Abbreviation)"
                name="shortName"
                value={formData.shortName}
                onChange={handleChange}
                inputProps={{ maxLength: 10 }}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
              />
              <TextField
                fullWidth
                type="number"
                label="Founded Year"
                name="foundedYear"
                value={formData.foundedYear}
                onChange={handleChange}
              />
            </Stack>
          </Paper>
        </Grid>

        {/* Colors & Venue */}
        <Grid item xs={12} md={6}>
          <Stack spacing={3}>
            {/* Colors */}
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <ColorIcon color="primary" />
                <Typography variant="h6">Team Colors</Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Primary"
                    value={formData.colors.primary}
                    onChange={(e) => handleNestedChange('colors', 'primary', e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Box sx={{ width: 20, height: 20, bgcolor: formData.colors.primary || '#ccc', border: '1px solid #ddd' }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Secondary"
                    value={formData.colors.secondary}
                    onChange={(e) => handleNestedChange('colors', 'secondary', e.target.value)}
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

            {/* Venue */}
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <StadiumIcon color="primary" />
                <Typography variant="h6">Home Venue</Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  label="Venue Name"
                  value={formData.homeVenue.name}
                  onChange={(e) => handleNestedChange('homeVenue', 'name', e.target.value)}
                />
                <TextField
                  fullWidth
                  label="Address"
                  value={formData.homeVenue.address}
                  onChange={(e) => handleNestedChange('homeVenue', 'address', e.target.value)}
                />
                <TextField
                  fullWidth
                  type="number"
                  label="Capacity"
                  value={formData.homeVenue.capacity}
                  onChange={(e) => handleNestedChange('homeVenue', 'capacity', e.target.value)}
                />
              </Stack>
            </Paper>
          </Stack>
        </Grid>

        {/* Contact Info */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <ContactIcon color="primary" />
              <Typography variant="h6">Contact Information</Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Email"
                  name="contactEmail"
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
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              startIcon={<SaveIcon />}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TeamSettings;