import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { AppBar, Toolbar, Typography, Button, Box, Container, Menu, MenuItem, Chip } from '@mui/material';
import { AdminPanelSettings as AdminIcon } from '@mui/icons-material';
import { logout } from '../redux/slices/authSlice';
import usePermissions from '../hooks/usePermissions';
import PermissionGate from './PermissionGate';
import { ROLES } from '../utils/permissions';

const Layout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { roleName, hasRole } = usePermissions();
  const [adminMenuAnchor, setAdminMenuAnchor] = React.useState(null);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleAdminMenuOpen = (event) => {
    setAdminMenuAnchor(event.currentTarget);
  };

  const handleAdminMenuClose = () => {
    setAdminMenuAnchor(null);
  };

  const navigateToAdmin = (path) => {
    navigate(path);
    handleAdminMenuClose();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Football League Management
          </Typography>
          <Button color="inherit" onClick={() => navigate('/dashboard')}>Dashboard</Button>
          <Button color="inherit" onClick={() => navigate('/leagues')}>Leagues</Button>
          <Button color="inherit" onClick={() => navigate('/teams')}>Teams</Button>
          <Button color="inherit" onClick={() => navigate('/fixtures')}>Fixtures</Button>
          <Button color="inherit" onClick={() => navigate('/events')}>Events</Button>
          
          {/* Admin Menu */}
          <PermissionGate minRole={ROLES.LEAGUE_MANAGER}>
            <Button
              color="inherit"
              startIcon={<AdminIcon />}
              onClick={handleAdminMenuOpen}
            >
              Admin
            </Button>
            <Menu
              anchorEl={adminMenuAnchor}
              open={Boolean(adminMenuAnchor)}
              onClose={handleAdminMenuClose}
            >
              <MenuItem onClick={() => navigateToAdmin('/admin/permissions')}>
                Permission Matrix
              </MenuItem>
              <PermissionGate minRole={ROLES.LEAGUE_ADMIN}>
                <MenuItem onClick={() => navigateToAdmin('/admin/roles')}>
                  Role Management
                </MenuItem>
              </PermissionGate>
            </Menu>
          </PermissionGate>

          <Chip
            label={roleName}
            size="small"
            sx={{ ml: 2, mr: 2 }}
            color="secondary"
          />
          <Button color="inherit" onClick={handleLogout}>Logout</Button>
        </Toolbar>
      </AppBar>
      <Container component="main" sx={{ mt: 4, mb: 4, flex: 1 }}>
        <Outlet />
      </Container>
    </Box>
  );
};

export default Layout;
