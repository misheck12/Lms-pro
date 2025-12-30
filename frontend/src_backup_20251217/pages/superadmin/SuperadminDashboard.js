import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Alert,
  CircularProgress,
  useTheme,
  useMediaQuery,
  IconButton,
  InputBase,
  Badge,
  Avatar,
  Paper,
  Grid,
  Button,
  Chip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Security as SecurityIcon,
  Settings as SettingsIcon,
  Backup as BackupIcon,
  VpnKey as ApiKeyIcon,
  Menu as MenuIcon,
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  Logout as LogoutIcon,
  Person as PersonIcon,
  SportsSoccer as LeagueIcon,
  Assessment as ReportIcon,
  Campaign as AnnouncementIcon,
  Add as AddIcon
} from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import SystemMetrics from './components/SystemMetrics';
import UserManagement from './components/UserManagement';
import AuditLogs from './components/AuditLogs';
import GlobalSettings from './components/GlobalSettings';
import BackupManagement from './components/BackupManagement';
import ApiKeyManagement from './components/ApiKeyManagement';
import SuperAdminLeagues from './components/SuperAdminLeagues';
import SuperAdminReports from './components/SuperAdminReports';
import SuperAdminAnnouncements from './components/SuperAdminAnnouncements';
import QuickStats from './components/QuickStats';
import LeagueDetails from '../leagues/LeagueDetails';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';

import DashboardLayout from '../../components/DashboardLayout';

const menuItems = [
  {
    id: 0,
    label: 'Dashboard',
    icon: DashboardIcon,
    component: SystemMetrics
  },
  {
    id: 1,
    label: 'User Management',
    icon: PeopleIcon,
    component: UserManagement
  },
  {
    id: 2,
    label: 'Leagues',
    icon: LeagueIcon,
    component: SuperAdminLeagues
  },
  {
    id: 3,
    label: 'Reports',
    icon: ReportIcon,
    component: SuperAdminReports
  },
  {
    id: 4,
    label: 'Announcements',
    icon: AnnouncementIcon,
    component: SuperAdminAnnouncements
  },
  {
    id: 5,
    label: 'Audit Logs',
    icon: SecurityIcon,
    component: AuditLogs
  },
  {
    id: 6,
    label: 'Settings',
    icon: SettingsIcon,
    component: GlobalSettings
  },
  {
    id: 7,
    label: 'Backups',
    icon: BackupIcon,
    component: BackupManagement
  },
  {
    id: 8,
    label: 'API Keys',
    icon: ApiKeyIcon,
    component: ApiKeyManagement
  }
];

const SuperAdminDashboard = () => {
  // Dashboard component
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, hasRole } = usePermissions();
  const [activeTab, setActiveTab] = useState(0);
  const [selectedLeagueId, setSelectedLeagueId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notificationCount] = useState(2);

  const ActiveComponent = menuItems[activeTab]?.component;

  useEffect(() => {
    if (!hasRole(ROLES.SUPERADMIN)) {
      navigate('/unauthorized');
      return;
    }
    setLoading(false);
  }, [hasRole, navigate]);

  const handleMenuClick = (index) => {
    setActiveTab(index);
    setSelectedLeagueId(null); // Reset selected league when changing tabs
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <DashboardLayout
      title="Super Admin"
      menuItems={menuItems}
      user={user}
      activeTab={activeTab}
      onTabChange={handleMenuClick}
    >
      {/* Quick Stats (Show on all tabs) */}
      <QuickStats />

      {/* Welcome Section (Only on Dashboard tab) */}
      {activeTab === 0 && (
        <Box sx={{ mb: 5 }}>
          {/* Hero Card */}
          <Paper sx={{
            p: 0,
            borderRadius: '24px',
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 20px 40px rgba(15, 23, 42, 0.2)'
          }}>
            <Box sx={{ 
              position: 'absolute', 
              top: -100, 
              right: -100, 
              width: 300, 
              height: 300, 
              borderRadius: '50%', 
              bgcolor: 'rgba(255,255,255,0.05)' 
            }} />
            <Box sx={{ 
              position: 'absolute', 
              bottom: -50, 
              left: -50, 
              width: 200, 
              height: 200, 
              borderRadius: '50%', 
              bgcolor: 'rgba(255,255,255,0.05)' 
            }} />
            
            <Grid container alignItems="center" sx={{ position: 'relative', zIndex: 1, p: 5 }}>
              <Grid item xs={12} md={8}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Chip 
                    label={new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    sx={{ 
                      bgcolor: 'rgba(255,255,255,0.1)', 
                      color: 'white', 
                      fontWeight: 600,
                      border: '1px solid rgba(255,255,255,0.2)'
                    }} 
                  />
                </Box>
                <Typography variant="h3" fontWeight={800} gutterBottom sx={{ mb: 2 }}>
                  Welcome back, {user?.name?.split(' ')[0]}
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.8, mb: 4, maxWidth: 600, fontSize: '1.1rem', lineHeight: 1.6 }}>
                  Here's what's happening in your league today. You have full control over users, leagues, and system settings.
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button 
                    variant="contained" 
                    sx={{ 
                      bgcolor: 'white',
                      color: 'primary.main',
                      borderRadius: '12px',
                      px: 3,
                      py: 1.2,
                      fontWeight: 700,
                      textTransform: 'none',
                      boxShadow: '0 4px 14px rgba(0,0,0,0.1)',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' }
                    }}
                    onClick={() => handleMenuClick(2)} // Go to Leagues
                  >
                    Manage Leagues
                  </Button>
                  <Button 
                    variant="outlined" 
                    sx={{ 
                      borderColor: 'rgba(255,255,255,0.3)',
                      color: 'white',
                      borderRadius: '12px',
                      px: 3,
                      py: 1.2,
                      fontWeight: 700,
                      textTransform: 'none',
                      '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' }
                    }}
                    onClick={() => handleMenuClick(1)} // Go to Users
                  >
                        View Users
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Active Component Render */}
      <Box sx={{ 
        animation: 'fadeIn 0.3s ease-in-out',
        '@keyframes fadeIn': {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' }
        }
      }}>
        {activeTab === 2 && selectedLeagueId ? (
          <Box>
            <Button 
              startIcon={<MenuIcon sx={{ transform: 'rotate(180deg)' }} />}
              onClick={() => setSelectedLeagueId(null)} 
              sx={{ mb: 3, borderRadius: '8px' }}
            >
              Back to League List
            </Button>
            <LeagueDetails leagueId={selectedLeagueId} />
          </Box>
        ) : (
          ActiveComponent && <ActiveComponent onLeagueSelect={setSelectedLeagueId} />
        )}
      </Box>
    </DashboardLayout>
  );
};

export default SuperAdminDashboard;
