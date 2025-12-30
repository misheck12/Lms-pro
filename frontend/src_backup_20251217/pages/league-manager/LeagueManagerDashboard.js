import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  CalendarMonth as ScheduleIcon,
  Place as VenueIcon,
  Message as CommunicationIcon,
  Today as MatchDayIcon,
  Leaderboard as StandingsIcon,
  Gavel as DisputeIcon,
  Assessment as ReportsIcon
} from '@mui/icons-material';
import axios from 'axios';
import ManagerOverview from './components/ManagerOverview';
import MatchScheduling from './components/MatchScheduling';
import VenueManagement from './components/VenueManagement';
import TeamCommunications from './components/TeamCommunications';
import MatchDayOperations from './components/MatchDayOperations';
import StandingsManagement from './components/StandingsManagement';
import DisputeManagement from './components/DisputeManagement';
import OperationalReports from './components/OperationalReports';
import LeagueManagerQuickStats from './components/LeagueManagerQuickStats';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';

import DashboardLayout from '../../components/DashboardLayout';

const menuItems = [
  { label: 'Overview', icon: DashboardIcon },
  { label: 'Scheduling', icon: ScheduleIcon },
  { label: 'Venues', icon: VenueIcon },
  { label: 'Communications', icon: CommunicationIcon },
  { label: 'Match Day', icon: MatchDayIcon },
  { label: 'Standings', icon: StandingsIcon },
  { label: 'Disputes', icon: DisputeIcon },
  { label: 'Reports', icon: ReportsIcon }
];

const LeagueManagerDashboard = () => {
  const { leagueId: paramLeagueId } = useParams();
  const navigate = useNavigate();
  const { user, hasRole } = usePermissions();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [leagues, setLeagues] = useState([]);
  const [selectedLeague, setSelectedLeague] = useState(paramLeagueId || '');

  useEffect(() => {
    if (!hasRole(ROLES.LEAGUE_MANAGER)) {
      navigate('/unauthorized');
      return;
    }
    fetchLeagues();
  }, [hasRole, navigate]);

  const fetchLeagues = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/leagues', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeagues(response.data.data);
      
      if (!selectedLeague && response.data.data.length > 0) {
        setSelectedLeague(response.data.data[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch leagues');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (newValue) => {
    setActiveTab(newValue);
  };

  const handleLeagueChange = (event) => {
    setSelectedLeague(event.target.value);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (leagues.length === 0) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="info">
          No leagues available. Please contact an administrator.
        </Alert>
      </Box>
    );
  }

  return (
    <DashboardLayout
      title="League Manager"
      menuItems={menuItems}
      user={user}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {/* League Selector */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
        <FormControl sx={{ minWidth: 250, bgcolor: 'white', borderRadius: 1 }}>
          <InputLabel>Select League</InputLabel>
          <Select
            value={selectedLeague}
            onChange={handleLeagueChange}
            label="Select League"
            size="small"
          >
            {leagues.map((league) => (
              <MenuItem key={league._id} value={league._id}>
                {league.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Quick Stats */}
      {selectedLeague && <LeagueManagerQuickStats leagueId={selectedLeague} />}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Tab Content */}
      {selectedLeague && (
        <Box>
          {activeTab === 0 && <ManagerOverview leagueId={selectedLeague} />}
          {activeTab === 1 && <MatchScheduling leagueId={selectedLeague} />}
          {activeTab === 2 && <VenueManagement leagueId={selectedLeague} />}
          {activeTab === 3 && <TeamCommunications leagueId={selectedLeague} />}
          {activeTab === 4 && <MatchDayOperations leagueId={selectedLeague} />}
          {activeTab === 5 && <StandingsManagement leagueId={selectedLeague} />}
          {activeTab === 6 && <DisputeManagement leagueId={selectedLeague} />}
          {activeTab === 7 && <OperationalReports leagueId={selectedLeague} />}
        </Box>
      )}
    </DashboardLayout>
  );
};

export default LeagueManagerDashboard;
