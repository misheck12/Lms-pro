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
  Groups as TeamsIcon,
  CalendarMonth as ScheduleIcon,
  SportsScore as RefereeIcon,
  AssignmentInd as StaffIcon,
  AttachMoney as FinancialIcon,
  Assessment as ReportsIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import axios from 'axios';
import LeagueOverview from './components/LeagueOverview';
import LeagueTeamManagement from './components/LeagueTeamManagement';
import LeagueScheduleConfig from './components/LeagueScheduleConfig';
import LeagueRefereeManagement from './components/LeagueRefereeManagement';
import LeagueDataClerkManagement from './components/LeagueDataClerkManagement';
import LeagueFinancial from './components/LeagueFinancial';
import LeagueReports from './components/LeagueReports';
import LeagueSettings from './components/LeagueSettings';
import LeagueAdminQuickStats from './components/LeagueAdminQuickStats';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';

import DashboardLayout from '../../components/DashboardLayout';

const menuItems = [
  { label: 'Overview', icon: DashboardIcon },
  { label: 'Teams', icon: TeamsIcon },
  { label: 'Schedule', icon: ScheduleIcon },
  { label: 'Referees', icon: RefereeIcon },
  { label: 'Data Clerks', icon: StaffIcon },
  { label: 'Financial', icon: FinancialIcon },
  { label: 'Reports', icon: ReportsIcon },
  { label: 'Settings', icon: SettingsIcon }
];

const LeagueAdminDashboard = () => {
  const { leagueId: paramLeagueId } = useParams();
  const navigate = useNavigate();
  const { user, hasRole } = usePermissions();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [leagues, setLeagues] = useState([]);
  const [selectedLeague, setSelectedLeague] = useState(paramLeagueId || '');

  useEffect(() => {
    // Check if user has league admin access
    if (!hasRole(ROLES.LEAGUE_ADMIN)) {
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
          No leagues available. Please contact a superadmin to create leagues.
        </Alert>
      </Box>
    );
  }

  return (
    <DashboardLayout
      title="League Admin"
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
      {selectedLeague && <LeagueAdminQuickStats leagueId={selectedLeague} />}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Tab Content */}
      {selectedLeague && (
        <Box>
          {activeTab === 0 && <LeagueOverview leagueId={selectedLeague} />}
          {activeTab === 1 && <LeagueTeamManagement leagueId={selectedLeague} />}
          {activeTab === 2 && <LeagueScheduleConfig leagueId={selectedLeague} />}
          {activeTab === 3 && <LeagueRefereeManagement leagueId={selectedLeague} />}
          {activeTab === 4 && <LeagueDataClerkManagement leagueId={selectedLeague} />}
          {activeTab === 5 && <LeagueFinancial leagueId={selectedLeague} />}
          {activeTab === 6 && <LeagueReports leagueId={selectedLeague} />}
          {activeTab === 7 && <LeagueSettings leagueId={selectedLeague} onUpdate={fetchLeagues} />}
        </Box>
      )}
    </DashboardLayout>
  );
};

export default LeagueAdminDashboard;
