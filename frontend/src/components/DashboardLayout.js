import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Paper,
  Avatar,
  IconButton,
  InputBase,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
  EmojiEvents as LeagueIcon, // Fallback icon
  ChevronRight as ChevronRightIcon
} from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import Badge from '@mui/material/Badge';

const DashboardLayout = ({ title, menuItems, user, logoIcon, activeTab: externalActiveTab, onTabChange, children }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [internalActiveTab, setInternalActiveTab] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeTab = externalActiveTab !== undefined ? externalActiveTab : internalActiveTab;
  const handleTabChange = (index) => {
    if (onTabChange) {
      onTabChange(index);
    } else {
      setInternalActiveTab(index);
    }
    setMobileOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const ActiveComponent = !children && menuItems ? menuItems[activeTab]?.component : null;
  const LogoIcon = logoIcon || LeagueIcon;

  // Modern SaaS Design Styles
  const mainContainerStyle = {
    display: 'flex',
    minHeight: '100vh',
    bgcolor: '#f8f9fa',
    overflow: 'hidden'
  };

  const sidebarStyle = {
    width: 280,
    bgcolor: '#ffffff',
    borderRight: '1px solid',
    borderColor: 'divider',
    display: { xs: mobileOpen ? 'flex' : 'none', md: 'flex' },
    flexDirection: 'column',
    zIndex: 1200,
    position: { xs: 'fixed', md: 'relative' },
    height: '100vh',
    transition: 'width 0.2s ease-in-out'
  };

  const contentAreaStyle = {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    overflow: 'hidden',
    bgcolor: '#f8f9fa'
  };

  const headerStyle = {
    height: 80,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    px: 4,
    bgcolor: 'rgba(248, 249, 250, 0.8)',
    backdropFilter: 'blur(8px)',
    zIndex: 1100,
    position: 'sticky',
    top: 0
  };

  return (
    <Box sx={mainContainerStyle}>
      {/* Mobile Backdrop */}
      {isMobile && mobileOpen && (
        <Box
          onClick={() => setMobileOpen(false)}
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(0,0,0,0.5)',
            zIndex: 1199,
            display: { xs: 'block', md: 'none' }
          }}
        />
      )}
      
      {/* Sidebar */}
      <Box sx={sidebarStyle}>
        {/* Logo Area */}
        <Box sx={{ p: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ 
            width: 40, 
            height: 40, 
            bgcolor: 'primary.main', 
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)'
          }}>
            <LogoIcon />
          </Box>
          <Typography variant="h6" fontWeight={800} color="text.primary" sx={{ letterSpacing: '-0.5px' }}>
            LMS
          </Typography>
        </Box>

        <Box sx={{ px: 3, mb: 2 }}>
          <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ letterSpacing: '0.5px', textTransform: 'uppercase' }}>
            {title || 'Dashboard'}
          </Typography>
        </Box>

        <List sx={{ px: 2, flex: 1, overflowY: 'auto' }}>
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeTab === index;
            return (
              <ListItem key={index} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => handleTabChange(index)}
                  sx={{
                    borderRadius: '12px',
                    py: 1.5,
                    px: 2.5,
                    backgroundColor: isActive ? 'primary.main' : 'transparent',
                    color: isActive ? 'white' : 'text.secondary',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: isActive ? 'primary.dark' : 'rgba(0,0,0,0.04)',
                      transform: 'translateX(4px)'
                    }
                  }}
                >
                  <ListItemIcon sx={{ 
                    minWidth: 40, 
                    color: isActive ? 'white' : 'text.secondary',
                    transition: 'color 0.2s ease'
                  }}>
                    <Icon fontSize="small" />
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

        <Box sx={{ p: 3 }}>
          <Paper 
            elevation={0}
            sx={{ 
              p: 2, 
              bgcolor: 'rgba(25, 118, 210, 0.08)', 
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mb: 2
            }}
          >
            <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main' }}>
              {user?.name?.charAt(0) || 'U'}
            </Avatar>
            <Box sx={{ overflow: 'hidden' }}>
              <Typography variant="subtitle2" fontWeight={700} noWrap>
                {user?.name || 'User'}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {user?.roleName || 'User'}
              </Typography>
            </Box>
          </Paper>
           <ListItemButton 
            onClick={handleLogout} 
            sx={{ 
              borderRadius: '12px', 
              color: 'error.main',
              '&:hover': { bgcolor: 'error.lighter' }
            }}
          >
              <ListItemIcon sx={{ minWidth: 40, color: 'error.main' }}>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }} />
           </ListItemButton>
        </Box>
      </Box>

      {/* Main Content */}
      <Box sx={contentAreaStyle}>
        {/* Header */}
        <Box sx={headerStyle}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {isMobile && (
              <IconButton onClick={() => setMobileOpen(!mobileOpen)}>
                <MenuIcon />
              </IconButton>
            )}
            <Box>
              <Typography variant="h5" fontWeight={800} color="text.primary">
                {menuItems[activeTab]?.label}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Overview of your system performance
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Search Bar */}
            <Box sx={{
              display: { xs: 'none', sm: 'flex' },
              alignItems: 'center',
              bgcolor: 'white',
              borderRadius: '12px',
              px: 2,
              py: 1,
              border: '1px solid',
              borderColor: 'divider',
              width: 320,
              transition: 'all 0.2s',
              '&:focus-within': {
                borderColor: 'primary.main',
                boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.1)'
              }
            }}>
              <SearchIcon sx={{ color: 'text.secondary', mr: 1.5, fontSize: 20 }} />
              <InputBase 
                placeholder="Search anything..." 
                sx={{ fontSize: '0.9rem', width: '100%' }}
              />
            </Box>

            <IconButton 
              sx={{ 
                bgcolor: 'white', 
                border: '1px solid', 
                borderColor: 'divider',
                borderRadius: '12px',
                width: 40,
                height: 40
              }}
            >
              <Badge badgeContent={3} color="error" variant="dot">
                <NotificationsIcon fontSize="small" color="action" />
              </Badge>
            </IconButton>
          </Box>
        </Box>

        {/* Content Scroll Area */}
        <Box sx={{ 
          flexGrow: 1, 
          overflowY: 'auto', 
          p: 4,
          pb: 10
        }}>
          {children ? children : (ActiveComponent && <ActiveComponent />)}
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardLayout;
