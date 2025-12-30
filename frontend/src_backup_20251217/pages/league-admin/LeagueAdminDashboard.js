import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  CircularProgress,
  Alert,
  Fade,
  Autocomplete,
  TextField,
  Typography,
  Chip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  CalendarToday as SeasonIcon,
  Category as DivisionIcon,
  Groups as TeamsIcon,
  CalendarMonth as ScheduleIcon,
  SportsScore as RefereeIcon,
  AssignmentInd as StaffIcon,
  People as UsersIcon,
  Campaign as AnnouncementIcon,
  AttachMoney as FinancialIcon,
  Assessment as ReportsIcon,
  Analytics as AnalyticsIcon,
  History as AuditIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import axios from 'axios';
import LeagueOverview from './components/LeagueOverview';
import LeagueSeasonManagement from './components/LeagueSeasonManagement';
import LeagueDivisionManagement from './components/LeagueDivisionManagement';
import LeagueTeamManagement from './components/LeagueTeamManagement';
import LeagueScheduleConfig from './components/LeagueScheduleConfig';
import LeagueRefereeManagement from './components/LeagueRefereeManagement';
import LeagueDataClerkManagement from './components/LeagueDataClerkManagement';
import LeagueUserManagement from './components/LeagueUserManagement';
import LeagueAnnouncements from './components/LeagueAnnouncements';
import LeagueFinancial from './components/LeagueFinancial';
import LeagueReports from './components/LeagueReports';
import LeagueAnalytics from './components/LeagueAnalytics';
import LeagueAuditLogs from './components/LeagueAuditLogs';
import LeagueSettings from './components/LeagueSettings';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';
import DashboardLayout from '../../components/DashboardLayout';

const menuItems = [
  { label: 'Overview', icon: DashboardIcon },
  { label: 'Seasons', icon: SeasonIcon },
  { label: 'Divisions', icon: DivisionIcon },
  { label: 'Teams', icon: TeamsIcon },
  { label: 'Schedule', icon: ScheduleIcon },
  { label: 'Referees', icon: RefereeIcon },
  { label: 'Data Clerks', icon: StaffIcon },
  { label: 'Users', icon: UsersIcon },
  { label: 'Announcements', icon: AnnouncementIcon },
  { label: 'Financial', icon: FinancialIcon },
  { label: 'Reports', icon: ReportsIcon },
  { label: 'Analytics', icon: AnalyticsIcon },
  { label: 'Audit Logs', icon: AuditIcon },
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

  const handleLeagueChange = (event, newValue) => {
    if (newValue) {
      setSelectedLeague(newValue._id);
    }
  };

  const getSelectedLeagueData = () => {
    return leagues.find(l => l._id === selectedLeague);
  };

  if (loading) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '100vh',
          bgcolor: '#f8fafc'
        }}
      >
        <CircularProgress size={40} />
      </Box>
    );
  }

  const selectedLeagueData = getSelectedLeagueData();

  return (
    <DashboardLayout
      title="League Administration"
      menuItems={menuItems}
      user={user}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {/* Header & League Selector Row */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
           <Typography variant="h5" fontWeight={700} color="#1e293b">
             {menuItems[activeTab]?.label || 'Dashboard'}
           </Typography>
           <Typography variant="body2" color="text.secondary">
             Manage your league operations and settings
           </Typography>
        </Box>

        {leagues.length > 0 && (
          <Box sx={{ minWidth: 250, display: 'flex', alignItems: 'center', gap: 2 }}>
             {selectedLeagueData && (
               <Chip 
                  label={selectedLeagueData.tierName || `Tier ${selectedLeagueData.tier || '?'}`} 
                  size="small"
                  sx={{ bgcolor: '#eff6ff', color: '#1d4ed8', fontWeight: 600, borderRadius: 1 }}
               />
             )}
             <Autocomplete
              value={selectedLeagueData || null}
              onChange={handleLeagueChange}
              options={leagues}
              getOptionLabel={(option) => option.name}
              disableClearable
              size="small"
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Select League"
                  sx={{ 
                    bgcolor: 'white',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2
                    }
                  }}
                />
              )}
              sx={{ width: 220 }}
            />
          </Box>
        )}
      </Box>

      {/* Error Alert */}
      {error && (
        <Fade in>
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        </Fade>
      )}

      {/* Tab Content */}
      {selectedLeague && (
        <Fade in timeout={300} key={activeTab}>
          <Box sx={{ minHeight: '400px' }}>
            {activeTab === 0 && <LeagueOverview leagueId={selectedLeague} />}
            {activeTab === 1 && <LeagueSeasonManagement leagueId={selectedLeague} />}
            {activeTab === 2 && <LeagueDivisionManagement leagueId={selectedLeague} />}
            {activeTab === 3 && <LeagueTeamManagement leagueId={selectedLeague} />}
            {activeTab === 4 && <LeagueScheduleConfig leagueId={selectedLeague} />}
            {activeTab === 5 && <LeagueRefereeManagement leagueId={selectedLeague} />}
            {activeTab === 6 && <LeagueDataClerkManagement leagueId={selectedLeague} />}
            {activeTab === 7 && <LeagueUserManagement leagueId={selectedLeague} />}
            {activeTab === 8 && <LeagueAnnouncements leagueId={selectedLeague} />}
            {activeTab === 9 && <LeagueFinancial leagueId={selectedLeague} />}
            {activeTab === 10 && <LeagueReports leagueId={selectedLeague} />}
            {activeTab === 11 && <LeagueAnalytics leagueId={selectedLeague} />}
            {activeTab === 12 && <LeagueAuditLogs leagueId={selectedLeague} />}
            {activeTab === 13 && <LeagueSettings leagueId={selectedLeague} onUpdate={fetchLeagues} />}
          </Box>
        </Fade>
      )}
    </DashboardLayout>
  );
};

export default LeagueAdminDashboard;
