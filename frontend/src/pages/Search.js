import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  CircularProgress,
  Alert,
  Divider
} from '@mui/material';
import {
  Search as SearchIcon,
  SportsSoccer as LeagueIcon,
  Groups as TeamsIcon,
  CalendarMonth as FixturesIcon,
  SportsScore as RefereeIcon,
  Person as PlayerIcon
} from '@mui/icons-material';
import api from '../services/api';

const Search = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({
    leagues: [],
    teams: [],
    fixtures: [],
    referees: [],
    players: []
  });

  useEffect(() => {
    if (query.trim()) {
      performSearch(query);
    }
  }, [query]);

  const performSearch = async (searchQuery) => {
    setLoading(true);
    try {
      // TODO: Replace with actual API calls
      // Mock search results
      setTimeout(() => {
        setResults({
          leagues: [
            { _id: '1', name: 'Premier League', season: '2025', teams: 20 },
            { _id: '2', name: 'Championship League', season: '2025', teams: 24 }
          ],
          teams: [
            { _id: '1', name: 'Manchester United', shortName: 'MUN', division: 'Premier League' },
            { _id: '2', name: 'Liverpool FC', shortName: 'LIV', division: 'Premier League' }
          ],
          fixtures: [
            { _id: '1', homeTeam: 'Team A', awayTeam: 'Team B', date: '2025-12-15', status: 'scheduled' },
            { _id: '2', homeTeam: 'Team C', awayTeam: 'Team D', date: '2025-12-16', status: 'scheduled' }
          ],
          referees: [
            { _id: '1', name: 'John Doe', licenseLevel: 'FIFA', rating: 4.5 },
            { _id: '2', name: 'Jane Smith', licenseLevel: 'National', rating: 4.2 }
          ],
          players: [
            { _id: '1', name: 'Player One', team: 'Team A', position: 'Forward', jerseyNumber: 10 },
            { _id: '2', name: 'Player Two', team: 'Team B', position: 'Midfielder', jerseyNumber: 8 }
          ]
        });
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('Search failed:', error);
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      performSearch(query);
    }
  };

  const getTotalResults = () => {
    return Object.values(results).reduce((sum, arr) => sum + arr.length, 0);
  };

  const renderLeagues = () => (
    <List>
      {results.leagues.map((league) => (
        <ListItem
          key={league._id}
          button
          onClick={() => navigate(`/leagues/${league._id}`)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <ListItemAvatar>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <LeagueIcon />
            </Avatar>
          </ListItemAvatar>
          <ListItemText
            primary={league.name}
            secondary={`Season ${league.season} • ${league.teams} teams`}
          />
        </ListItem>
      ))}
      {results.leagues.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
          No leagues found
        </Typography>
      )}
    </List>
  );

  const renderTeams = () => (
    <List>
      {results.teams.map((team) => (
        <ListItem
          key={team._id}
          button
          onClick={() => navigate(`/teams/${team._id}`)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <ListItemAvatar>
            <Avatar sx={{ bgcolor: 'success.main' }}>
              <TeamsIcon />
            </Avatar>
          </ListItemAvatar>
          <ListItemText
            primary={team.name}
            secondary={
              <>
                <Chip label={team.shortName} size="small" sx={{ mr: 1 }} />
                {team.division}
              </>
            }
          />
        </ListItem>
      ))}
      {results.teams.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
          No teams found
        </Typography>
      )}
    </List>
  );

  const renderFixtures = () => (
    <List>
      {results.fixtures.map((fixture) => (
        <ListItem
          key={fixture._id}
          button
          onClick={() => navigate(`/fixtures/${fixture._id}`)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <ListItemAvatar>
            <Avatar sx={{ bgcolor: 'info.main' }}>
              <FixturesIcon />
            </Avatar>
          </ListItemAvatar>
          <ListItemText
            primary={`${fixture.homeTeam} vs ${fixture.awayTeam}`}
            secondary={
              <>
                {new Date(fixture.date).toLocaleDateString()}
                <Chip
                  label={fixture.status}
                  size="small"
                  color={fixture.status === 'completed' ? 'success' : 'default'}
                  sx={{ ml: 1 }}
                />
              </>
            }
          />
        </ListItem>
      ))}
      {results.fixtures.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
          No fixtures found
        </Typography>
      )}
    </List>
  );

  const renderReferees = () => (
    <List>
      {results.referees.map((referee) => (
        <ListItem
          key={referee._id}
          button
          onClick={() => navigate(`/referees/${referee._id}`)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <ListItemAvatar>
            <Avatar sx={{ bgcolor: 'warning.main' }}>
              <RefereeIcon />
            </Avatar>
          </ListItemAvatar>
          <ListItemText
            primary={referee.name}
            secondary={
              <>
                <Chip label={referee.licenseLevel} size="small" sx={{ mr: 1 }} />
                Rating: {referee.rating}/5
              </>
            }
          />
        </ListItem>
      ))}
      {results.referees.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
          No referees found
        </Typography>
      )}
    </List>
  );

  const renderPlayers = () => (
    <List>
      {results.players.map((player) => (
        <ListItem
          key={player._id}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <ListItemAvatar>
            <Avatar sx={{ bgcolor: 'secondary.main' }}>
              <PlayerIcon />
            </Avatar>
          </ListItemAvatar>
          <ListItemText
            primary={player.name}
            secondary={
              <>
                {player.team} • {player.position}
                <Chip label={`#${player.jerseyNumber}`} size="small" sx={{ ml: 1 }} />
              </>
            }
          />
        </ListItem>
      ))}
      {results.players.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
          No players found
        </Typography>
      )}
    </List>
  );

  return (
    <Box>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        Search
      </Typography>

      {/* Search Input */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box component="form" onSubmit={handleSearchSubmit}>
            <TextField
              fullWidth
              placeholder="Search for leagues, teams, fixtures, referees, or players..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              autoFocus
            />
          </Box>
        </CardContent>
      </Card>

      {/* Results */}
      {query.trim() && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={600}>
                Search Results
              </Typography>
              {!loading && (
                <Chip
                  label={`${getTotalResults()} results`}
                  color="primary"
                  size="small"
                />
              )}
            </Box>

            <Divider sx={{ mb: 2 }} />

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : getTotalResults() === 0 ? (
              <Alert severity="info">
                No results found for "{query}". Try different keywords.
              </Alert>
            ) : (
              <>
                <Tabs
                  value={activeTab}
                  onChange={(e, newValue) => setActiveTab(newValue)}
                  sx={{ mb: 2 }}
                  variant="scrollable"
                  scrollButtons="auto"
                >
                  <Tab label={`Leagues (${results.leagues.length})`} />
                  <Tab label={`Teams (${results.teams.length})`} />
                  <Tab label={`Fixtures (${results.fixtures.length})`} />
                  <Tab label={`Referees (${results.referees.length})`} />
                  <Tab label={`Players (${results.players.length})`} />
                </Tabs>

                {activeTab === 0 && renderLeagues()}
                {activeTab === 1 && renderTeams()}
                {activeTab === 2 && renderFixtures()}
                {activeTab === 3 && renderReferees()}
                {activeTab === 4 && renderPlayers()}
              </>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default Search;
