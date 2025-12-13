import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Chip,
  Avatar,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Rating,
  LinearProgress,
  Alert,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  CircularProgress
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  CheckCircle as ClaimIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import api from '../../services/api';

const RefereeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [ratingDialog, setRatingDialog] = useState(false);
  const [newRating, setNewRating] = useState({
    rating: 5,
    categories: {
      decisionMaking: 5,
      positioning: 5,
      communication: 5,
      fitness: 5,
      consistency: 5
    },
    comment: ''
  });
  const [availableFixtures, setAvailableFixtures] = useState([]);
  const [loadingFixtures, setLoadingFixtures] = useState(false);
  const [claimDialog, setClaimDialog] = useState(false);
  const [selectedFixture, setSelectedFixture] = useState(null);

  useEffect(() => {
    fetchProfile();
    fetchStatistics();
    fetchAssignments();
  }, [id]);

  useEffect(() => {
    if (activeTab === 4) {
      fetchAvailableFixtures();
    }
  }, [activeTab]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/referees/${id}/profile`);
      setProfile(response.data.data);
    } catch (err) {
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await api.get(`/referees/${id}/statistics`);
      setStatistics(response.data.data);
    } catch (err) {
      console.error('Failed to load statistics');
    }
  };

  const fetchAssignments = async () => {
    try {
      const response = await api.get(`/referees/${id}/assignments`);
      setAssignments(response.data.data);
    } catch (err) {
      console.error('Failed to load assignments');
    }
  };

  const handleSaveProfile = async () => {
    try {
      await api.post('/referees/profile', profile);
      setSuccess('Profile updated successfully');
      setEditMode(false);
      fetchProfile();
    } catch (err) {
      setError('Failed to update profile');
    }
  };

  const handleSubmitRating = async () => {
    try {
      await api.post(`/referees/${id}/rate`, newRating);
      setSuccess('Rating submitted successfully');
      setRatingDialog(false);
      fetchProfile();
      fetchStatistics();
    } catch (err) {
      setError('Failed to submit rating');
    }
  };

  const fetchAvailableFixtures = async () => {
    try {
      setLoadingFixtures(true);
      const response = await api.get('/referees/available-fixtures');
      setAvailableFixtures(response.data.data);
    } catch (err) {
      console.error('Failed to load available fixtures');
    } finally {
      setLoadingFixtures(false);
    }
  };

  const handleClaimFixture = async () => {
    try {
      await api.post(`/referees/fixtures/${selectedFixture._id}/claim`);
      setSuccess('Fixture claimed successfully!');
      setClaimDialog(false);
      setSelectedFixture(null);
      fetchAvailableFixtures();
      fetchAssignments();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to claim fixture');
      setClaimDialog(false);
    }
  };

  const openClaimDialog = (fixture) => {
    setSelectedFixture(fixture);
    setClaimDialog(true);
  };

  const getEligibilityColor = (eligibility) => {
    if (!eligibility) return 'default';
    return eligibility.eligible ? 'success' : 'error';
  };

  const getEligibilityText = (eligibility) => {
    if (!eligibility) return 'Unknown';
    return eligibility.eligible ? 'Eligible' : eligibility.reason;
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (!profile) return <Typography>Profile not found</Typography>;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Referee Profile</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {editMode ? (
            <>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveProfile}
              >
                Save
              </Button>
              <Button
                variant="outlined"
                onClick={() => setEditMode(false)}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => setEditMode(true)}
            >
              Edit Profile
            </Button>
          )}
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {/* Profile Header */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item>
              <Avatar
                src={profile.user?.avatar}
                sx={{ width: 100, height: 100 }}
              >
                {profile.user?.name?.charAt(0)}
              </Avatar>
            </Grid>
            <Grid item xs>
              <Typography variant="h5">{profile.user?.name}</Typography>
              <Typography variant="body1" color="text.secondary">
                {profile.user?.email}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Chip
                  label={profile.licenseLevel}
                  color="primary"
                  size="small"
                />
                <Chip
                  label={`${profile.yearsOfExperience} years exp.`}
                  size="small"
                />
                {profile.isActive ? (
                  <Chip
                    icon={<CheckIcon />}
                    label="Active"
                    color="success"
                    size="small"
                  />
                ) : (
                  <Chip
                    icon={<CancelIcon />}
                    label="Inactive"
                    color="error"
                    size="small"
                  />
                )}
              </Box>
            </Grid>
            <Grid item>
              <Box sx={{ textAlign: 'center' }}>
                <Rating
                  value={profile.statistics?.averageRating || 0}
                  precision={0.1}
                  readOnly
                  size="large"
                />
                <Typography variant="body2" color="text.secondary">
                  {profile.statistics?.totalRatings || 0} ratings
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Statistics Overview */}
      {statistics && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Matches
                </Typography>
                <Typography variant="h4">{statistics.statistics.totalMatches}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Completion Rate
                </Typography>
                <Typography variant="h4">{statistics.completionRate.toFixed(1)}%</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Average Rating
                </Typography>
                <Typography variant="h4">{statistics.statistics.averageRating.toFixed(2)}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Cards Issued
                </Typography>
                <Typography variant="h4">
                  {statistics.statistics.yellowCardsIssued + statistics.statistics.redCardsIssued}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Tabs */}
      <Paper sx={{ mb: 2 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab label="Profile Details" />
          <Tab label="Availability" />
          <Tab label="Assignments" />
          <Tab label="Performance" />
          <Tab label="Available Fixtures" />
        </Tabs>
      </Paper>

      {/* Tab Content */}
      {activeTab === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Professional Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="License Number"
                  value={profile.licenseNumber || ''}
                  onChange={(e) => setProfile({ ...profile, licenseNumber: e.target.value })}
                  disabled={!editMode}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth disabled={!editMode}>
                  <InputLabel>License Level</InputLabel>
                  <Select
                    value={profile.licenseLevel}
                    onChange={(e) => setProfile({ ...profile, licenseLevel: e.target.value })}
                    label="License Level"
                  >
                    <MenuItem value="Regional">Regional</MenuItem>
                    <MenuItem value="National">National</MenuItem>
                    <MenuItem value="FIFA">FIFA</MenuItem>
                    <MenuItem value="Level 1">Level 1</MenuItem>
                    <MenuItem value="Level 2">Level 2</MenuItem>
                    <MenuItem value="Level 3">Level 3</MenuItem>
                    <MenuItem value="Level 4">Level 4</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Years of Experience"
                  type="number"
                  value={profile.yearsOfExperience || 0}
                  onChange={(e) => setProfile({ ...profile, yearsOfExperience: parseInt(e.target.value) })}
                  disabled={!editMode}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Max Matches Per Week"
                  type="number"
                  value={profile.maxMatchesPerWeek || 3}
                  onChange={(e) => setProfile({ ...profile, maxMatchesPerWeek: parseInt(e.target.value) })}
                  disabled={!editMode}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom>
              Payment Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Rate Per Match"
                  type="number"
                  value={profile.payment?.ratePerMatch || 0}
                  onChange={(e) => setProfile({
                    ...profile,
                    payment: { ...profile.payment, ratePerMatch: parseFloat(e.target.value) }
                  })}
                  disabled={!editMode}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Currency"
                  value={profile.payment?.currency || 'USD'}
                  onChange={(e) => setProfile({
                    ...profile,
                    payment: { ...profile.payment, currency: e.target.value }
                  })}
                  disabled={!editMode}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {activeTab === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Weekly Availability
            </Typography>
            <Grid container spacing={2}>
              {Object.keys(profile.availability || {}).map((day) => (
                <Grid item xs={12} md={6} key={day}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={profile.availability[day]}
                        onChange={(e) => setProfile({
                          ...profile,
                          availability: {
                            ...profile.availability,
                            [day]: e.target.checked
                          }
                        })}
                        disabled={!editMode}
                      />
                    }
                    label={day.charAt(0).toUpperCase() + day.slice(1)}
                  />
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {activeTab === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Match Assignments
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Match</TableCell>
                    <TableCell>Division</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {assignments.map((assignment) => (
                    <TableRow key={assignment._id}>
                      <TableCell>
                        {new Date(assignment.scheduledDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {assignment.homeTeam?.name} vs {assignment.awayTeam?.name}
                      </TableCell>
                      <TableCell>{assignment.division?.name}</TableCell>
                      <TableCell>
                        <Chip
                          label={assignment.status}
                          size="small"
                          color={assignment.status === 'completed' ? 'success' : 'default'}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {assignments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography color="text.secondary">No assignments</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {activeTab === 3 && statistics && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Category Ratings
                </Typography>
                {Object.entries(statistics.categoryAverages).map(([category, value]) => (
                  <Box key={category} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">
                        {category.replace(/([A-Z])/g, ' $1').trim()}
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {value}/5
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(parseFloat(value) / 5) * 100}
                      sx={{ height: 8, borderRadius: 1 }}
                    />
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Match Statistics
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Yellow Cards
                    </Typography>
                    <Typography variant="h5">
                      {statistics.statistics.yellowCardsIssued}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Red Cards
                    </Typography>
                    <Typography variant="h5">
                      {statistics.statistics.redCardsIssued}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Penalties
                    </Typography>
                    <Typography variant="h5">
                      {statistics.statistics.penaltiesAwarded}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Cancelled
                    </Typography>
                    <Typography variant="h5">
                      {statistics.statistics.cancelledMatches}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {activeTab === 4 && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Available Fixtures to Claim</Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={fetchAvailableFixtures}
                disabled={loadingFixtures}
              >
                Refresh
              </Button>
            </Box>
            
            {loadingFixtures ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date & Time</TableCell>
                      <TableCell>Match</TableCell>
                      <TableCell>Division</TableCell>
                      <TableCell>Venue</TableCell>
                      <TableCell>Eligibility</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {availableFixtures.map((fixture) => (
                      <TableRow key={fixture._id}>
                        <TableCell>
                          <Typography variant="body2">
                            {new Date(fixture.scheduledDate).toLocaleDateString()}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(fixture.scheduledDate).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {fixture.homeTeam?.name} vs {fixture.awayTeam?.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={fixture.division?.name}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {fixture.venue?.name || 'TBD'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getEligibilityText(fixture.eligibility)}
                            color={getEligibilityColor(fixture.eligibility)}
                            size="small"
                            icon={fixture.eligibility?.eligible ? <ClaimIcon /> : <InfoIcon />}
                          />
                        </TableCell>
                        <TableCell align="center">
                          {fixture.eligibility?.eligible ? (
                            <Button
                              variant="contained"
                              color="primary"
                              size="small"
                              startIcon={<ClaimIcon />}
                              onClick={() => openClaimDialog(fixture)}
                            >
                              Claim
                            </Button>
                          ) : (
                            <Tooltip title={fixture.eligibility?.reason || 'Not eligible'}>
                              <span>
                                <Button
                                  variant="outlined"
                                  size="small"
                                  disabled
                                >
                                  Not Eligible
                                </Button>
                              </span>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {availableFixtures.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          <Typography color="text.secondary" sx={{ py: 4 }}>
                            No available fixtures found
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      )}

      {/* Claim Confirmation Dialog */}
      <Dialog open={claimDialog} onClose={() => setClaimDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Claim Fixture</DialogTitle>
        <DialogContent>
          {selectedFixture && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body1" gutterBottom>
                Are you sure you want to claim this fixture?
              </Typography>
              <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Match
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {selectedFixture.homeTeam?.name} vs {selectedFixture.awayTeam?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Date & Time
                </Typography>
                <Typography variant="body1">
                  {new Date(selectedFixture.scheduledDate).toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Venue
                </Typography>
                <Typography variant="body1">
                  {selectedFixture.venue?.name || 'TBD'}
                </Typography>
              </Box>
              <Alert severity="info" sx={{ mt: 2 }}>
                Once claimed, you will be assigned as the referee for this match. You can unclaim up to 48 hours before the match.
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClaimDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleClaimFixture} startIcon={<ClaimIcon />}>
            Confirm Claim
          </Button>
        </DialogActions>
      </Dialog>

      {/* Rating Dialog */}
      <Dialog open={ratingDialog} onClose={() => setRatingDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Rate Referee Performance</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography gutterBottom>Overall Rating</Typography>
            <Rating
              value={newRating.rating}
              onChange={(e, value) => setNewRating({ ...newRating, rating: value })}
              size="large"
            />
            
            <Divider sx={{ my: 2 }} />
            
            <Typography gutterBottom>Category Ratings</Typography>
            {Object.keys(newRating.categories).map((category) => (
              <Box key={category} sx={{ mb: 2 }}>
                <Typography variant="body2" gutterBottom>
                  {category.replace(/([A-Z])/g, ' $1').trim()}
                </Typography>
                <Rating
                  value={newRating.categories[category]}
                  onChange={(e, value) => setNewRating({
                    ...newRating,
                    categories: { ...newRating.categories, [category]: value }
                  })}
                />
              </Box>
            ))}
            
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Comment"
              value={newRating.comment}
              onChange={(e) => setNewRating({ ...newRating, comment: e.target.value })}
              sx={{ mt: 2 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRatingDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmitRating}>
            Submit Rating
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RefereeProfile;