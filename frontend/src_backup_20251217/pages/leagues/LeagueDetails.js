import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  TextField,
  MenuItem,
  IconButton,
  Tabs,
  Tab,
  Card,
  CardContent,
  Avatar,
  Stack,
  Skeleton,
  Tooltip
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Add as AddIcon,
  PersonRemove as RemoveIcon,
  ArrowBack as ArrowBackIcon,
  EmojiEvents as TrophyIcon,
  CalendarToday as CalendarIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  Public as PublicIcon,
  Place as PlaceIcon,
  Description as DescriptionIcon,
  SportsSoccer as SportsSoccerIcon,
  Flag as FlagIcon,
  GroupAdd as GroupAddIcon
} from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import { ROLES } from '../../utils/permissions';
import api from '../../services/api';

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Stack direction="row" spacing={2} alignItems="center">
        <Avatar sx={{ bgcolor: `${color}.light`, color: `${color}.main` }}>
          {icon}
        </Avatar>
        <Box>
          <Typography variant="h4" fontWeight="bold">
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
        </Box>
      </Stack>
    </CardContent>
  </Card>
);

const LeagueDetails = ({ leagueId: propLeagueId }) => {
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const id = propLeagueId || paramId;
  const [league, setLeague] = useState(null);
  const [stats, setStats] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [teams, setTeams] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [assignAdminDialog, setAssignAdminDialog] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchLeagueData();
  }, [id]);

  const fetchLeagueData = async () => {
    try {
      setLoading(true);
      const [leagueRes, statsRes, seasonsRes, adminsRes, teamsRes] = await Promise.all([
        api.get(`/leagues/${id}`),
        api.get(`/leagues/${id}/stats`),
        api.get(`/leagues/${id}/seasons`),
        api.get(`/superadmin/users?role=80&league=${id}`),
        api.get(`/teams?league=${id}`)
      ]);
      setLeague(leagueRes.data.data);
      setStats(statsRes.data.data);
      setSeasons(seasonsRes.data.data);
      setAdmins(adminsRes.data.data);
      setTeams(teamsRes.data.data);
    } catch (err) {
      setError('Failed to fetch league data');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      const response = await api.get('/superadmin/users?role=80');
      setAvailableUsers(response.data.data);
    } catch (err) {
      console.error('Failed to fetch users');
    }
  };

  const handleAssignAdminOpen = () => {
    fetchAvailableUsers();
    setAssignAdminDialog(true);
  };

  const handleAssignAdmin = async () => {
    try {
      await api.post('/roles/assign-league', {
        userId: selectedUser,
        leagueId: id,
        role: 80 // LEAGUE_ADMIN
      });
      setAssignAdminDialog(false);
      fetchLeagueData();
    } catch (err) {
      setError('Failed to assign admin');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/leagues/${id}`);
      navigate('/leagues');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete league');
      setDeleteDialog(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get(`/leagues/${id}/export`);
      const dataStr = JSON.stringify(response.data.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${league.name.replace(/\s+/g, '_')}_export.json`;
      link.click();
    } catch (err) {
      setError('Failed to export league data');
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Skeleton variant="rectangular" height={200} sx={{ mb: 3, borderRadius: 2 }} />
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
          </Grid>
          <Grid item xs={12} md={4}>
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  if (!league) return <Typography>League not found</Typography>;

  return (
    <Box sx={{ p: 3 }}>
      {/* Header Section */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 3, 
          background: 'linear-gradient(45deg, #1976d2 30%, #2196f3 90%)',
          color: 'white',
          borderRadius: 2
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Button 
              startIcon={<ArrowBackIcon />} 
              onClick={() => navigate('/leagues')}
              sx={{ color: 'white', mb: 2, opacity: 0.8, '&:hover': { opacity: 1 } }}
            >
              Back to Leagues
            </Button>
            <Typography variant="h3" fontWeight="bold" gutterBottom>
              {league.name}
            </Typography>
            <Stack direction="row" spacing={2} alignItems="center">
              <Chip 
                icon={<PublicIcon sx={{ color: 'white !important' }} />} 
                label={league.country} 
                sx={{ 
                  bgcolor: 'rgba(255, 255, 255, 0.2)', 
                  color: 'white',
                  backdropFilter: 'blur(5px)'
                }} 
              />
              {league.region && (
                <Chip 
                  icon={<PlaceIcon sx={{ color: 'white !important' }} />} 
                  label={league.region} 
                  sx={{ 
                    bgcolor: 'rgba(255, 255, 255, 0.2)', 
                    color: 'white',
                    backdropFilter: 'blur(5px)'
                  }} 
                />
              )}
              <Chip 
                label={league.isActive ? 'Active' : 'Inactive'} 
                color={league.isActive ? 'success' : 'default'}
                sx={{ 
                  bgcolor: league.isActive ? 'rgba(46, 125, 50, 0.9)' : 'rgba(0, 0, 0, 0.4)',
                  color: 'white'
                }}
              />
            </Stack>
          </Box>
          <Stack direction="row" spacing={1}>
            <PermissionGate minRole={ROLES.LEAGUE_MANAGER}>
              <Tooltip title="Add Team">
                <IconButton 
                  onClick={() => navigate('/teams/new', { state: { leagueId: id } })} 
                  sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)' }}
                >
                  <GroupAddIcon />
                </IconButton>
              </Tooltip>
            </PermissionGate>
            <PermissionGate permission="league:read">
              <Tooltip title="Export Data">
                <IconButton onClick={handleExport} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)' }}>
                  <DownloadIcon />
                </IconButton>
              </Tooltip>
            </PermissionGate>
            <PermissionGate permission="league:update">
              <Tooltip title="Edit League">
                <IconButton onClick={() => navigate(`/leagues/${id}/edit`)} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)' }}>
                  <EditIcon />
                </IconButton>
              </Tooltip>
            </PermissionGate>
            <PermissionGate minRole={ROLES.SUPERADMIN}>
              <Tooltip title="Delete League">
                <IconButton onClick={() => setDeleteDialog(true)} sx={{ color: '#ffcdd2', bgcolor: 'rgba(255,0,0,0.1)' }}>
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            </PermissionGate>
          </Stack>
        </Box>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Tabs Navigation */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="league details tabs">
          <Tab icon={<TrophyIcon />} iconPosition="start" label="Overview" />
          <Tab icon={<CalendarIcon />} iconPosition="start" label="Seasons" />
          <Tab icon={<GroupAddIcon />} iconPosition="start" label="Teams" />
          <Tab icon={<PeopleIcon />} iconPosition="start" label="Administrators" />
          <Tab icon={<SettingsIcon />} iconPosition="start" label="Settings" />
        </Tabs>
      </Box>

      {/* Overview Tab */}
      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          {/* Stats Cards */}
          <Grid item xs={12} sm={6} md={3}>
            <StatCard 
              title="Total Seasons" 
              value={stats?.totalSeasons || 0} 
              icon={<CalendarIcon />} 
              color="primary" 
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard 
              title="Active Seasons" 
              value={stats?.activeSeasons || 0} 
              icon={<FlagIcon />} 
              color="success" 
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard 
              title="Total Teams" 
              value={stats?.totalTeams || 0} 
              icon={<PeopleIcon />} 
              color="warning" 
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard 
              title="Divisions" 
              value={stats?.totalDivisions || 0} 
              icon={<SportsSoccerIcon />} 
              color="info" 
            />
          </Grid>

          {/* Description */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DescriptionIcon color="action" />
                Description
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                {league.description || 'No description provided for this league.'}
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Seasons Tab */}
      <TabPanel value={tabValue} index={1}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h6">Seasons History</Typography>
          <PermissionGate permission="season:create">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate(`/leagues/${id}/seasons/create`)}
            >
              Add Season
            </Button>
          </PermissionGate>
        </Box>
        
        {seasons.length > 0 ? (
          <Grid container spacing={2}>
            {seasons.map((season) => (
              <Grid item xs={12} md={6} lg={4} key={season._id}>
                <Card 
                  sx={{ 
                    cursor: 'pointer',
                    transition: '0.3s',
                    '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 }
                  }}
                  onClick={() => navigate(`/seasons/${season._id}`)}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                      <Typography variant="h6" fontWeight="bold">{season.name}</Typography>
                      <Chip
                        label={season.status}
                        color={season.status === 'active' ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>
                    <Stack direction="row" spacing={1} alignItems="center" color="text.secondary">
                      <CalendarIcon fontSize="small" />
                      <Typography variant="body2">
                        {new Date(season.startDate).toLocaleDateString()} - {new Date(season.endDate).toLocaleDateString()}
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">No seasons found for this league.</Typography>
            <PermissionGate permission="season:create">
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                sx={{ mt: 2 }}
                onClick={() => navigate(`/leagues/${id}/seasons/create`)}
              >
                Create First Season
              </Button>
            </PermissionGate>
          </Paper>
        )}
      </TabPanel>

      {/* Teams Tab */}
      <TabPanel value={tabValue} index={2}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h6">Teams</Typography>
          <PermissionGate minRole={ROLES.LEAGUE_MANAGER}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/teams/new', { state: { leagueId: id } })}
            >
              Add Team
            </Button>
          </PermissionGate>
        </Box>

        {teams.length > 0 ? (
          <Grid container spacing={2}>
            {teams.map((team) => (
              <Grid item xs={12} sm={6} md={4} key={team._id}>
                <Card 
                  sx={{ 
                    cursor: 'pointer',
                    transition: '0.3s',
                    '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 }
                  }}
                  onClick={() => navigate(`/teams/${team._id}/edit`)}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Avatar 
                        sx={{ 
                          bgcolor: team.colors?.primary || 'primary.main',
                          color: team.colors?.secondary || 'white'
                        }}
                      >
                        {team.shortName?.substring(0, 2) || team.name.substring(0, 2)}
                      </Avatar>
                      <Box>
                        <Typography variant="h6" fontWeight="bold">{team.name}</Typography>
                        <Typography variant="body2" color="text.secondary">{team.homeVenue?.name}</Typography>
                      </Box>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      <Chip 
                        label={team.isActive ? 'Active' : 'Inactive'} 
                        color={team.isActive ? 'success' : 'default'} 
                        size="small" 
                      />
                      {team.division && (
                        <Chip label={team.division.name} size="small" variant="outlined" />
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">No teams found for this league.</Typography>
            <PermissionGate minRole={ROLES.LEAGUE_MANAGER}>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                sx={{ mt: 2 }}
                onClick={() => navigate('/teams/new', { state: { leagueId: id } })}
              >
                Create First Team
              </Button>
            </PermissionGate>
          </Paper>
        )}
      </TabPanel>

      {/* Administrators Tab */}
      <TabPanel value={tabValue} index={3}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h6">League Administrators</Typography>
          <PermissionGate minRole={ROLES.SUPERADMIN}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAssignAdminOpen}
            >
              Assign Admin
            </Button>
          </PermissionGate>
        </Box>

        {admins.length > 0 ? (
          <Grid container spacing={2}>
            {admins.map((admin) => (
              <Grid item xs={12} sm={6} md={4} key={admin._id}>
                <Card variant="outlined">
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      {admin.name.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {admin.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {admin.email}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">No administrators assigned to this league.</Typography>
          </Paper>
        )}
      </TabPanel>

      {/* Settings Tab */}
      <TabPanel value={tabValue} index={4}>
        <Paper sx={{ p: 3, maxWidth: 600 }}>
          <Typography variant="h6" gutterBottom>
            Configuration
          </Typography>
          <Divider sx={{ mb: 3 }} />
          
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Points for Win
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {league.settings.pointsForWin}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Points for Draw
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {league.settings.pointsForDraw}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Max Teams per Division
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {league.settings.maxTeamsPerDivision}
              </Typography>
            </Grid>
          </Grid>
          
          <Box sx={{ mt: 4 }}>
            <PermissionGate permission="league:update">
              <Button 
                variant="outlined" 
                startIcon={<EditIcon />}
                onClick={() => navigate(`/leagues/${id}/edit`)}
              >
                Edit Settings
              </Button>
            </PermissionGate>
          </Box>
        </Paper>
      </TabPanel>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete League</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{league.name}</strong>? This action cannot be undone and will remove all associated seasons, teams, and matches.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete League
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Admin Dialog */}
      <Dialog open={assignAdminDialog} onClose={() => setAssignAdminDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Assign League Administrator</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              select
              fullWidth
              label="Select User"
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              helperText="Select a user to grant admin privileges for this league"
            >
              {availableUsers.map((user) => (
                <MenuItem key={user._id} value={user._id}>
                  {user.name} ({user.email})
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignAdminDialog(false)}>Cancel</Button>
          <Button onClick={handleAssignAdmin} variant="contained">
            Assign
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeagueDetails;
