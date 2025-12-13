import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Chip,
  Button,
  Badge,
  Alert,
  CircularProgress,
  Menu,
  MenuItem,
  Divider
} from '@mui/material';
import {
  Notifications as NotificationIcon,
  Security as SecurityIcon,
  AttachMoney as FinancialIcon,
  CalendarMonth as ScheduleIcon,
  Groups as TeamIcon,
  Person as PlayerIcon,
  SportsScore as RefereeIcon,
  Storage as DataIcon,
  Info as GeneralIcon,
  Delete as DeleteIcon,
  DoneAll as ReadAllIcon,
  FilterList as FilterIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import axios from 'axios';
import { format } from 'date-fns';
import usePermissions from '../../hooks/usePermissions';

const NotificationCenter = () => {
  const { user } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [unreadCount, setUnreadCount] = useState({});
  const [filterAnchor, setFilterAnchor] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState('all');

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 30000);
    return () => clearInterval(interval);
  }, [activeTab, priorityFilter]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = {};
      
      if (activeTab !== 'all') params.category = activeTab;
      if (priorityFilter !== 'all') params.priority = priorityFilter;

      const response = await axios.get('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setNotifications(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/notifications/unread-count', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUnreadCount(response.data.data);
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `/api/notifications/${notificationId}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchNotifications();
      fetchUnreadCount();
    } catch (err) {
      setError('Failed to mark as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      const body = activeTab !== 'all' ? { category: activeTab } : {};
      await axios.put('/api/notifications/read-all', body, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
      fetchUnreadCount();
    } catch (err) {
      setError('Failed to mark all as read');
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/notifications/${notificationId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
      fetchUnreadCount();
    } catch (err) {
      setError('Failed to delete notification');
    }
  };

  const handleClearRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete('/api/notifications/clear-read', {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (err) {
      setError('Failed to clear notifications');
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      system: <NotificationIcon />,
      security: <SecurityIcon />,
      financial: <FinancialIcon />,
      schedule: <ScheduleIcon />,
      team: <TeamIcon />,
      player: <PlayerIcon />,
      referee: <RefereeIcon />,
      data: <DataIcon />,
      general: <GeneralIcon />
    };
    return icons[category] || <NotificationIcon />;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      urgent: 'error',
      high: 'warning',
      medium: 'info',
      low: 'default'
    };
    return colors[priority] || 'default';
  };

  const categories = [
    { value: 'all', label: 'All', icon: <NotificationIcon /> },
    { value: 'system', label: 'System', icon: <NotificationIcon /> },
    { value: 'security', label: 'Security', icon: <SecurityIcon /> },
    { value: 'financial', label: 'Financial', icon: <FinancialIcon /> },
    { value: 'schedule', label: 'Schedule', icon: <ScheduleIcon /> },
    { value: 'team', label: 'Team', icon: <TeamIcon /> },
    { value: 'player', label: 'Player', icon: <PlayerIcon /> },
    { value: 'referee', label: 'Referee', icon: <RefereeIcon /> },
    { value: 'data', label: 'Data', icon: <DataIcon /> },
    { value: 'general', label: 'General', icon: <GeneralIcon /> }
  ];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight={600} gutterBottom>
            Notification Center
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {unreadCount.total > 0 ? `${unreadCount.total} unread notifications` : 'All caught up!'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            startIcon={<FilterIcon />}
            onClick={(e) => setFilterAnchor(e.currentTarget)}
          >
            Filter
          </Button>
          <Button
            startIcon={<ReadAllIcon />}
            onClick={handleMarkAllAsRead}
            disabled={unreadCount.total === 0}
          >
            Mark All Read
          </Button>
          <Button
            startIcon={<DeleteIcon />}
            onClick={handleClearRead}
            color="error"
          >
            Clear Read
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Category Tabs */}
      <Card sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(e, value) => setActiveTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          {categories.map((cat) => (
            <Tab
              key={cat.value}
              value={cat.value}
              icon={
                <Badge
                  badgeContent={unreadCount.byCategory?.[cat.value] || 0}
                  color="error"
                >
                  {cat.icon}
                </Badge>
              }
              label={cat.label}
              iconPosition="start"
            />
          ))}
        </Tabs>
      </Card>

      {/* Notifications List */}
      <Card>
        <CardContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : notifications.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <NotificationIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No notifications
              </Typography>
            </Box>
          ) : (
            <List>
              {notifications.map((notification, index) => (
                <Box key={notification._id}>
                  <ListItem
                    sx={{
                      bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                      borderRadius: 1,
                      mb: 1
                    }}
                    secondaryAction={
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {!notification.isRead && (
                          <IconButton
                            edge="end"
                            onClick={() => handleMarkAsRead(notification._id)}
                            size="small"
                          >
                            <ReadAllIcon />
                          </IconButton>
                        )}
                        <IconButton
                          edge="end"
                          onClick={() => handleDelete(notification._id)}
                          size="small"
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    }
                  >
                    <ListItemIcon>
                      {getCategoryIcon(notification.category)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography variant="subtitle1" fontWeight={notification.isRead ? 400 : 600}>
                            {notification.title}
                          </Typography>
                          <Chip
                            label={notification.priority.toUpperCase()}
                            size="small"
                            color={getPriorityColor(notification.priority)}
                          />
                          {!notification.isRead && (
                            <Chip label="NEW" size="small" color="primary" />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.primary" sx={{ mb: 0.5 }}>
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {format(new Date(notification.createdAt), 'PPp')}
                          </Typography>
                          {notification.action && (
                            <Button
                              size="small"
                              sx={{ mt: 1 }}
                              href={notification.action.url}
                            >
                              {notification.action.label}
                            </Button>
                          )}
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < notifications.length - 1 && <Divider />}
                </Box>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {/* Filter Menu */}
      <Menu
        anchorEl={filterAnchor}
        open={Boolean(filterAnchor)}
        onClose={() => setFilterAnchor(null)}
      >
        <MenuItem disabled>
          <Typography variant="subtitle2">Priority Filter</Typography>
        </MenuItem>
        <MenuItem
          selected={priorityFilter === 'all'}
          onClick={() => {
            setPriorityFilter('all');
            setFilterAnchor(null);
          }}
        >
          All Priorities
        </MenuItem>
        <MenuItem
          selected={priorityFilter === 'urgent'}
          onClick={() => {
            setPriorityFilter('urgent');
            setFilterAnchor(null);
          }}
        >
          Urgent Only
        </MenuItem>
        <MenuItem
          selected={priorityFilter === 'high'}
          onClick={() => {
            setPriorityFilter('high');
            setFilterAnchor(null);
          }}
        >
          High Priority
        </MenuItem>
        <MenuItem
          selected={priorityFilter === 'medium'}
          onClick={() => {
            setPriorityFilter('medium');
            setFilterAnchor(null);
          }}
        >
          Medium Priority
        </MenuItem>
        <MenuItem
          selected={priorityFilter === 'low'}
          onClick={() => {
            setPriorityFilter('low');
            setFilterAnchor(null);
          }}
        >
          Low Priority
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default NotificationCenter;
