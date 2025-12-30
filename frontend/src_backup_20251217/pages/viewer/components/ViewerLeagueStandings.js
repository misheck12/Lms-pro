import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { EmojiEvents as TrophyIcon, ChevronRight as ChevronRightIcon } from '@mui/icons-material';
import axios from 'axios';

const ViewerLeagueStandings = () => {
  const navigate = useNavigate();
  const [leagues, setLeagues] = useState([]);
  const [selectedLeague, setSelectedLeague] = useState('');
  const [divisions, setDivisions] = useState([]);
  const [selectedDivision, setSelectedDivision] = useState('');
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeagues = async () => {
      try {
        const response = await axios.get('/api/v1/leagues');
        setLeagues(response.data);
        if (response.data.length > 0) {
          setSelectedLeague(response.data[0]._id);
        }
      } catch (error) {
        console.error('Error fetching leagues:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeagues();
  }, []);

  useEffect(() => {
    if (selectedLeague) {
      const fetchDivisions = async () => {
        try {
          const response = await axios.get(`/api/v1/leagues/${selectedLeague}`);
          const leagueData = response.data;
          // Get active season divisions
          if (leagueData.activeSeason) {
            const seasonResponse = await axios.get(`/api/v1/seasons/${leagueData.activeSeason}`);
            setDivisions(seasonResponse.data.divisions || []);
            if (seasonResponse.data.divisions?.length > 0) {
              setSelectedDivision(seasonResponse.data.divisions[0]._id);
            }
          }
        } catch (error) {
          console.error('Error fetching divisions:', error);
        }
      };

      fetchDivisions();
    }
  }, [selectedLeague]);

  useEffect(() => {
    if (selectedDivision) {
      const fetchStandings = async () => {
        try {
          const response = await axios.get(`/api/v1/standings/division/${selectedDivision}`);
          setStandings(response.data || []);
        } catch (error) {
          console.error('Error fetching standings:', error);
        }
      };

      fetchStandings();
    }
  }, [selectedDivision]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <TrophyIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6">League Standings</Typography>
          </Box>
          <Button
            size="small"
            endIcon={<ChevronRightIcon />}
            onClick={() => navigate(`/standings/${selectedDivision}`)}
            disabled={!selectedDivision}
          >
            View Full Standings
          </Button>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <FormControl fullWidth>
            <InputLabel>League</InputLabel>
            <Select
              value={selectedLeague}
              onChange={(e) => setSelectedLeague(e.target.value)}
              label="League"
            >
              {leagues.map((league) => (
                <MenuItem key={league._id} value={league._id}>
                  {league.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Division</InputLabel>
            <Select
              value={selectedDivision}
              onChange={(e) => setSelectedDivision(e.target.value)}
              label="Division"
              disabled={divisions.length === 0}
            >
              {divisions.map((division) => (
                <MenuItem key={division._id} value={division._id}>
                  {division.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {standings.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No standings available for this division.
          </Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Pos</TableCell>
                  <TableCell>Team</TableCell>
                  <TableCell align="center">P</TableCell>
                  <TableCell align="center">W</TableCell>
                  <TableCell align="center">D</TableCell>
                  <TableCell align="center">L</TableCell>
                  <TableCell align="center">GF</TableCell>
                  <TableCell align="center">GA</TableCell>
                  <TableCell align="center">GD</TableCell>
                  <TableCell align="center">Pts</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {standings.map((standing, index) => (
                  <TableRow key={standing._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography fontWeight="bold">{index + 1}</Typography>
                        {index < 3 && (
                          <TrophyIcon
                            sx={{
                              fontSize: 16,
                              color: index === 0 ? 'gold' : index === 1 ? 'silver' : '#CD7F32'
                            }}
                          />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <strong>{standing.team?.name || 'Unknown'}</strong>
                    </TableCell>
                    <TableCell align="center">{standing.played}</TableCell>
                    <TableCell align="center">{standing.won}</TableCell>
                    <TableCell align="center">{standing.drawn}</TableCell>
                    <TableCell align="center">{standing.lost}</TableCell>
                    <TableCell align="center">{standing.goalsFor}</TableCell>
                    <TableCell align="center">{standing.goalsAgainst}</TableCell>
                    <TableCell align="center">
                      <Chip
                        label={standing.goalDifference > 0 ? `+${standing.goalDifference}` : standing.goalDifference}
                        size="small"
                        color={standing.goalDifference > 0 ? 'success' : standing.goalDifference < 0 ? 'error' : 'default'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={standing.points} size="small" color="primary" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default ViewerLeagueStandings;
