import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Avatar,
  Box,
  useTheme,
  useMediaQuery,
  InputBase,
  alpha,
  Chip,
  Divider,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  Search as SearchIcon,
  AccountCircle as AccountIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import { logout } from '../redux/slices/authSlice';
import usePermissions from '../hooks/usePermissions';
import { ROLES } from '../utils/permissions';

const DashboardHeader = ({ onDrawerToggle }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, roleName } = usePermissions();

  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Mock notifications - replace with real data
  const notifications = [
    { id: 1, type: 'fixture_claimed', message: 'New fixture claimed by referee', time: '5 min ago', unread: true },
    { id: 2, type: 'match_result', message: 'Match result submitted for review', time: '1 hour ago', unread: true },
    { id: 3, type: 'team_update', message: 'Team roster updated', time: '2 hours ago', unread: false }
  ];

  const unreadCount = notifications.filter(n => n.unread).length;

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const getRoleColor = (role) => {
    const roleValue = user?.role || 0;
    if (roleValue >= ROLES.SUPERADMIN) return 'error';
    if (roleValue >= ROLES.LEAGUE_ADMIN) return 'warning';
    if (roleValue >= ROLES.LEAGUE_MANAGER) return 'primary';
    if (roleValue >= ROLES.TEAM_MANAGER) return 'secondary';
    if (roleValue >= ROLES.REFEREE) return 'info';
    return 'default';
  };

  return (
    <>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'background.paper', color: 'text.primary', borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar>
          {/* Mobile Menu Button */}
          {isMobile && (
            <IconButton
              edge="start"
              color="inherit"
              onClick={onDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}

          {/* Search Bar - Desktop */}
          <Box
            component="form"
            onSubmit={handleSearch}
            sx={{
              position: 'relative',
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.common.black, 0.04),
              '&:hover': {
                backgroundColor: alpha(theme.palette.common.black, 0.08),
              },
              marginRight: 2,
              marginLeft: 0,
              width: '100%',
              maxWidth: 400,
              display: { xs: 'none', sm: 'block' }
            }}
          >
            <Box
              sx={{
                padding: theme.spacing(0, 2),
                height: '100%',
                position: 'absolute',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'text.secondary'
              }}
            >
              <SearchIcon />
            </Box>
            <InputBase
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{
                color: 'inherit',
                width: '100%',
                '& .MuiInputBase-input': {
                  padding: theme.spacing(1, 1, 1, 0),
                  paddingLeft: `calc(1em + ${theme.spacing(4)})`,
                  transition: theme.transitions.create('width'),
                },
              }}
            />
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {/* Role Indicator */}
          <Chip
            label={roleName}
            size="small"
            color={getRoleColor()}
            sx={{ mr: 2, fontWeight: 600, display: { xs: 'none', sm: 'flex' } }}
          />

          {/* Notifications */}
          <IconButton
            color="inherit"
            onClick={(e) => setNotificationAnchor(e.currentTarget)}
          >
            <Badge badgeContent={unreadCount} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          {/* Profile Menu */}
          <IconButton
            edge="end"
            color="inherit"
            onClick={(e) => setProfileAnchor(e.currentTarget)}
            sx={{ ml: 1 }}
          >
            <Avatar
              sx={{ width: 32, height: 32, bgcolor: theme.palette.secondary.main }}
            >
              {user?.name?.charAt(0) || 'U'}
            </Avatar>
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Notifications Menu */}
      <Menu
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={() => setNotificationAnchor(null)}
        PaperProps={{
          sx: { width: 360, maxHeight: 400 }
        }}
      >
        <Box sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={600}>
            Notifications
          </Typography>
        </Box>
        {notifications.length === 0 ? (
          <MenuItem disabled>
            <Typography variant="body2" color="text.secondary">
              No notifications
            </Typography>
          </MenuItem>
        ) : (
          notifications.map((notification) => (
            <MenuItem
              key={notification.id}
              onClick={() => setNotificationAnchor(null)}
              sx={{
                py: 1.5,
                borderBottom: 1,
                borderColor: 'divider',
                bgcolor: notification.unread ? alpha(theme.palette.primary.main, 0.05) : 'transparent'
              }}
            >
              <Box sx={{ width: '100%' }}>
                <Typography variant="body2" fontWeight={notification.unread ? 600 : 400}>
                  {notification.message}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {notification.time}
                </Typography>
              </Box>
            </MenuItem>
          ))
        )}
        <MenuItem
          onClick={() => {
            navigate('/notifications');
            setNotificationAnchor(null);
          }}
          sx={{ justifyContent: 'center', borderTop: 1, borderColor: 'divider' }}
        >
          <Typography variant="body2" color="primary" fontWeight={600}>
            View All Notifications
          </Typography>
        </MenuItem>
      </Menu>

      {/* Profile Menu */}
      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={() => setProfileAnchor(null)}
        PaperProps={{
          sx: { width: 220 }
        }}
      >
        <Box sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {user?.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>
        <MenuItem
          onClick={() => {
            navigate('/profile');
            setProfileAnchor(null);
          }}
        >
          <ListItemIcon>
            <AccountIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>My Profile</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            navigate('/settings');
            setProfileAnchor(null);
          }}
        >
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Settings</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

export default DashboardHeader;
