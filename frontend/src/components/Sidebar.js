import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  useTheme,
  useMediaQuery,
  Avatar,
  Chip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  SportsSoccer as LeagueIcon,
  Groups as TeamsIcon,
  CalendarMonth as FixturesIcon,
  SportsScore as RefereeIcon,
  Assessment as StatsIcon,
  Event as EventIcon,
  AdminPanelSettings as AdminIcon,
  CheckCircle as AvailableIcon,
  Forum as ForumIcon,
  Settings as SettingsIcon,
  Help as HelpIcon,
  Logout as LogoutIcon
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import usePermissions from '../hooks/usePermissions';
import { ROLES } from '../utils/permissions';
import { useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';

const drawerWidth = 260;

const Sidebar = ({ mobileOpen, onClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user, hasRole } = usePermissions();

  const menuItems = [
    { label: 'Super Admin', icon: <DashboardIcon />, path: '/superadmin', roles: [ROLES.SUPERADMIN] },
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/', roles: [ROLES.VIEWER] },
    { label: 'Leagues', icon: <LeagueIcon />, path: '/leagues', roles: [ROLES.VIEWER] },
    { label: 'Teams', icon: <TeamsIcon />, path: '/teams', roles: [ROLES.VIEWER] },
    { label: 'My Team', icon: <TeamsIcon />, path: '/team-manager', roles: [ROLES.TEAM_MANAGER] },
    { label: 'Fixtures', icon: <FixturesIcon />, path: '/fixtures', roles: [ROLES.VIEWER] },
    { label: 'Referees', icon: <RefereeIcon />, path: '/referees', roles: [ROLES.VIEWER] },
    { label: 'Available Fixtures', icon: <AvailableIcon />, path: '/referees/available-fixtures', roles: [ROLES.REFEREE] },
    { label: 'Referee Dashboard', icon: <RefereeIcon />, path: '/referee-dashboard', roles: [ROLES.REFEREE] },
    { label: 'Data Entry', icon: <StatsIcon />, path: '/data-clerk', roles: [ROLES.DATA_CLERK] },
    { label: 'Statistics', icon: <StatsIcon />, path: '/statistics', roles: [ROLES.VIEWER] },
    { label: 'Reports', icon: <StatsIcon />, path: '/reports', roles: [ROLES.VIEWER] },
    { label: 'Workflows', icon: <AdminIcon />, path: '/workflows', roles: [ROLES.TEAM_MANAGER] },
    { label: 'Communications', icon: <ForumIcon />, path: '/communications', roles: [ROLES.VIEWER] },
    { label: 'Events', icon: <EventIcon />, path: '/events', roles: [ROLES.VIEWER] },
    { label: 'League Operations', icon: <AdminIcon />, path: '/league-manager', roles: [ROLES.LEAGUE_MANAGER] },
    { label: 'League Admin', icon: <AdminIcon />, path: '/league-admin', roles: [ROLES.LEAGUE_ADMIN] },
    { label: 'Admin', icon: <AdminIcon />, path: '/admin/permissions', roles: [ROLES.LEAGUE_MANAGER] }
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo Area */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar 
          sx={{ 
            bgcolor: theme.palette.primary.main,
            width: 40, 
            height: 40,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}
          variant="rounded"
        >
          L
        </Avatar>
        <Typography variant="h6" fontWeight={700} color="text.primary">
          LMS
        </Typography>
      </Box>

      <Box sx={{ px: 2, mb: 2 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ px: 2, mb: 1, display: 'block' }}>
          MAIN MENU
        </Typography>
        <List disablePadding>
          {menuItems.map((item) => {
            // Special filtering for Super Admin to reduce clutter
            if (user?.role === ROLES.SUPERADMIN) {
              const isSuperAdminItem = item.roles.includes(ROLES.SUPERADMIN);
              const isGeneralItem = item.roles.includes(ROLES.VIEWER);
              // Only show Super Admin specific items or general viewer items
              if (!isSuperAdminItem && !isGeneralItem) return null;
            }

            const hasAccess = item.roles.some(role => hasRole(role));
            if (!hasAccess) return null;

            const isActive = location.pathname === item.path;

            return (
              <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => {
                    navigate(item.path);
                    if (isMobile) onClose();
                  }}
                  sx={{
                    borderRadius: 2,
                    py: 1,
                    px: 2,
                    bgcolor: isActive ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                    color: isActive ? theme.palette.primary.main : 'text.secondary',
                    '&:hover': {
                      bgcolor: isActive ? alpha(theme.palette.primary.main, 0.15) : alpha(theme.palette.action.hover, 0.05),
                    }
                  }}
                >
                  <ListItemIcon sx={{ 
                    minWidth: 40,
                    color: isActive ? 'inherit' : 'text.secondary'
                  }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.label} 
                    primaryTypographyProps={{ 
                      fontSize: '0.9rem',
                      fontWeight: isActive ? 600 : 500
                    }} 
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ mx: 2, my: 1 }} />

      {/* Bottom Actions */}
      <Box sx={{ px: 2, pb: 2 }}>
        <List disablePadding>
          <ListItem disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton sx={{ borderRadius: 2, py: 1, px: 2, color: 'text.secondary' }}>
              <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                <SettingsIcon />
              </ListItemIcon>
              <ListItemText primary="Settings" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 500 }} />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2, py: 1, px: 2, color: theme.palette.error.main }}>
              <ListItemIcon sx={{ minWidth: 40, color: theme.palette.error.main }}>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 500 }} />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  );

  // Helper for alpha color since I can't import alpha from mui/material directly in the component body easily without import
  // Actually I imported alpha from @mui/material in DashboardHeader, let's check if I can import it here.
  // I didn't import alpha in the code above. I should add it.

  return (
    <Box
      component="nav"
      sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
    >
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: 'none' },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
            borderRight: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper'
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
