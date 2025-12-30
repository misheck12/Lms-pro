import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Chip,
  Box,
  Divider,
  Button,
  Badge,
  alpha,
  useTheme
} from '@mui/material';
import {
  Notifications as NotificationIcon,
  CheckCircle as CheckIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Delete as DeleteIcon,
  DoneAll as MarkAllReadIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import api from '../services/api';

const NotificationsCenter = ({ compact = false }) => {
  const theme = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  // Mock notifications - replace with API call
  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await api.get('/notifications');
      // setNotifications(response.data.data);
      
      // Mock data for now
      setNotifications([
        {
          _id: '1',
          type: 'fixture_claimed',
          title: 'Fixture Claimed',
          message: 'John Doe has claimed to referee a match on Dec 15',
          priority: 'medium',
          isRead: false,
          createdAt: new Date(Date.now() - 5 * 60000)
        },
        {
          _id: '2',
          type: 'match_result',
          title: 'Match Result Submitted',
          message: 'Match result for Team A vs Team B has been submitted',
          priority: 'high',
          isRead: false,
          createdAt: new Date(Date.now() - 60 * 60000)
        },
        {
          _id: '3',
          type: 'team_update',
          title: 'Team Roster Updated',
          message: 'Team C has updated their roster',
          priority: 'low',
          isRead: true,
          createdAt: new Date(Date.now() - 2 * 60 * 60000)
        },
        {
          _id: '4',
          type: 'fixture_scheduled',
          title: 'New Match Assignment',
          message: 'You have been assigned to referee a match on Dec 20',
          priority: 'high',
          isRead: false,
          createdAt: new Date(Date.now() - 3 * 60 * 60000)
        },
        {
          _id: '5',
          type: 'standing_update',
          title: 'Standings Updated',
          message: 'League standings have been recalculated',
          priority: 'low',
          isRead: true,
          createdAt: new Date(Date.now() - 24 * 60 * 60000)
        }
      ]);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'fixture_claimed':
      case 'fixture_scheduled':
        return <CheckIcon color="success" />;
      case 'match_result':
        return <InfoIcon color="info" />;
      case 'team_update':
      case 'standing_update':
        return <InfoIcon color="primary" />;
      case 'warning':
        return <WarningIcon color="warning" />;
      case 'error':
        return <ErrorIcon color="error" />;
      default:
        return <NotificationIcon color="action" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'default';
    }
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hour${Math.floor(seconds / 3600) > 1 ? 's' : ''} ago`;
    return `${Math.floor(seconds / 86400)} day${Math.floor(seconds / 86400) > 1 ? 's' : ''} ago`;
  };

  const handleMarkAsRead = async (id) => {
    try {
      // TODO: API call to mark as read
      // await api.put(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      // TODO: API call to mark all as read
      // await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      // TODO: API call to delete notification
      // await api.delete(`/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const displayNotifications = compact ? notifications.slice(0, 5) : notifications;

  return (
    <Card elevation={2}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" fontWeight={600}>
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Badge badgeContent={unreadCount} color="error" />
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton size="small" onClick={fetchNotifications} disabled={loading}>
              <RefreshIcon fontSize="small" />
            </IconButton>
            {unreadCount > 0 && (
              <IconButton size="small" onClick={handleMarkAllAsRead} title="Mark all as read">
                <MarkAllReadIcon fontSize="small" />
              </IconButton>
            )}
          </Box>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {displayNotifications.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <NotificationIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
            <Typography variant="body2" color="text.secondary">
              No notifications
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {displayNotifications.map((notification, index) => (
              <ListItem
                key={notification._id}
                sx={{
                  px: 0,
                  py: 1.5,
                  borderBottom: index < displayNotifications.length - 1 ? 1 : 0,
                  borderColor: 'divider',
                  bgcolor: !notification.isRead ? alpha(theme.palette.primary.main, 0.05) : 'transparent',
                  borderRadius: 1,
                  mb: 0.5,
                  cursor: 'pointer',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.08)
                  }
                }}
                onClick={() => !notification.isRead && handleMarkAsRead(notification._id)}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {getNotificationIcon(notification.type)}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Typography
                        variant="body2"
                        fontWeight={!notification.isRead ? 600 : 400}
                      >
                        {notification.title}
                      </Typography>
                      <Chip
                        label={notification.priority}
                        size="small"
                        color={getPriorityColor(notification.priority)}
                        sx={{ height: 20, fontSize: '0.7rem' }}
                      />
                    </Box>
                  }
                  secondary={
                    <>
                      <Typography variant="body2" color="text.secondary">
                        {notification.message}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {getTimeAgo(notification.createdAt)}
                      </Typography>
                    </>
                  }
                />
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(notification._id);
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </ListItem>
            ))}
          </List>
        )}

        {compact && notifications.length > 5 && (
          <Button
            fullWidth
            variant="text"
            sx={{ mt: 2 }}
            onClick={() => window.location.href = '/notifications'}
          >
            View All Notifications
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default NotificationsCenter;
