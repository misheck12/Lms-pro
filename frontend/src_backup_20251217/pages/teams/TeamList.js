import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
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
  Avatar
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  People as PeopleIcon
} from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import { getTeams } from '../../redux/slices/teamsSlice';

const TeamList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { teams, isLoading, isError, message } = useSelector((state) => state.teams);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    dispatch(getTeams({}));
  }, [dispatch]);

  const filteredTeams = teams.filter(team =>
    team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.shortName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Teams</Typography>
        <PermissionGate permission="team:create">
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/teams/create')}
          >
            Create Team
          </Button>
        </PermissionGate>
      </Box>

      {isError && <Alert severity="error" sx={{ mb: 2 }}>{message}</Alert>}

      <TextField
        fullWidth
        placeholder="Search teams..."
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

      {isLoading ? (
        <Typography>Loading...</Typography>
      ) : (
        <Grid container spacing={3}>
          {filteredTeams.map((team) => (
            <Grid item xs={12} sm={6} md={4} key={team._id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    {team.logo ? (
                      <Avatar src={team.logo} sx={{ width: 56, height: 56, mr: 2 }} />
                    ) : (
                      <Avatar sx={{ width: 56, height: 56, mr: 2, bgcolor: 'primary.main' }}>
                        {team.name.charAt(0)}
                      </Avatar>
                    )}
                    <Box>
                      <Typography variant="h6">{team.name}</Typography>
                      {team.shortName && (
                        <Typography variant="body2" color="text.secondary">
                          {team.shortName}
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  {team.league && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      League: {team.league.name}
                    </Typography>
                  )}

                  {team.division && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Division: {team.division.name}
                    </Typography>
                  )}

                  <Box sx={{ mt: 2, display: 'flex', gap: 1, alignItems: 'center' }}>
                    <PeopleIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {team.players?.length || 0} players
                    </Typography>
                  </Box>

                  <Box sx={{ mt: 2 }}>
                    <Chip
                      label={team.isActive ? 'Active' : 'Inactive'}
                      color={team.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    onClick={() => navigate(`/teams/${team._id}`)}
                  >
                    View Details
                  </Button>
                  <PermissionGate permission="team:update">
                    <Button
                      size="small"
                      onClick={() => navigate(`/teams/${team._id}/edit`)}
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

      {!isLoading && filteredTeams.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">
            No teams found
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default TeamList;
