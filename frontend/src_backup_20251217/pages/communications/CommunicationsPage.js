import { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Tabs, Tab, List, ListItem, ListItemText, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Chip, Alert, CircularProgress, Badge, IconButton } from '@mui/material';
import { Message, Announcement, BugReport, Send, Add, Reply } from '@mui/icons-material';
import axios from 'axios';
import { format } from 'date-fns';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';

const CommunicationsPage = () => {
  const { hasRole } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [messages, setMessages] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [issues, setIssues] = useState([]);
  const [newMessageDialog, setNewMessageDialog] = useState(false);
  const [newAnnouncementDialog, setNewAnnouncementDialog] = useState(false);
  const [newIssueDialog, setNewIssueDialog] = useState(false);
  const [messageForm, setMessageForm] = useState({ recipientIds: '', subject: '', body: '' });
  const [announcementForm, setAnnouncementForm] = useState({ title: '', content: '', priority: 'normal' });
  const [issueForm, setIssueForm] = useState({ title: '', description: '', type: 'support', priority: 'medium' });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (activeTab === 0) {
        const response = await axios.get('/api/communication/messages', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessages(response.data.data);
      } else if (activeTab === 1) {
        const response = await axios.get('/api/communication/announcements', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAnnouncements(response.data.data);
      } else if (activeTab === 2) {
        const response = await axios.get('/api/communication/issues', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setIssues(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    try {
      const token = localStorage.getItem('token');
      const recipientIds = messageForm.recipientIds.split(',').map(id => id.trim());

      await axios.post('/api/communication/messages', {
        ...messageForm,
        recipientIds
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSuccess('Message sent successfully');
      setNewMessageDialog(false);
      setMessageForm({ recipientIds: '', subject: '', body: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message');
    }
  };

  const handleCreateAnnouncement = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/communication/announcements', announcementForm, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSuccess('Announcement created successfully');
      setNewAnnouncementDialog(false);
      setAnnouncementForm({ title: '', content: '', priority: 'normal' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create announcement');
    }
  };

  const handleCreateIssue = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/communication/issues', issueForm, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSuccess('Issue reported successfully');
      setNewIssueDialog(false);
      setIssueForm({ title: '', description: '', type: 'support', priority: 'medium' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create issue');
    }
  };

  const getPriorityColor = (priority) => {
    const colors = { low: 'default', normal: 'info', medium: 'info', high: 'warning', urgent: 'error', critical: 'error' };
    return colors[priority] || 'default';
  };

  const getStatusColor = (status) => {
    const colors = { open: 'warning', in_progress: 'info', resolved: 'success', closed: 'default', rejected: 'error' };
    return colors[status] || 'default';
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={600} gutterBottom>Communications</Typography>
          <Typography variant="body1" color="text.secondary">Messages, announcements, and issue tracking</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {activeTab === 0 && <Button startIcon={<Send />} variant="contained" onClick={() => setNewMessageDialog(true)}>New Message</Button>}
          {activeTab === 1 && hasRole(ROLES.LEAGUE_MANAGER) && <Button startIcon={<Add />} variant="contained" onClick={() => setNewAnnouncementDialog(true)}>New Announcement</Button>}
          {activeTab === 2 && <Button startIcon={<BugReport />} variant="contained" onClick={() => setNewIssueDialog(true)}>Report Issue</Button>}
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Card>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab icon={<Badge badgeContent={messages.filter(m => !m.recipients[0]?.read).length} color="error"><Message /></Badge>} label="Messages" iconPosition="start" />
          <Tab icon={<Announcement />} label="Announcements" iconPosition="start" />
          <Tab icon={<BugReport />} label="Issues" iconPosition="start" />
        </Tabs>

        <CardContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>
          ) : (
            <>
              {activeTab === 0 && (
                <List>
                  {messages.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>No messages</Typography>
                  ) : (
                    messages.map((msg) => (
                      <Card key={msg._id} variant="outlined" sx={{ mb: 2, bgcolor: msg.recipients[0]?.read ? 'transparent' : 'action.hover' }}>
                        <ListItem>
                          <ListItemText
                            primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="subtitle1" fontWeight={600}>{msg.subject}</Typography>
                              <Chip label={msg.priority.toUpperCase()} size="small" color={getPriorityColor(msg.priority)} />
                            </Box>}
                            secondary={<Box>
                              <Typography variant="body2">From: {msg.sender?.name}</Typography>
                              <Typography variant="caption">{format(new Date(msg.createdAt), 'PPp')}</Typography>
                            </Box>}
                          />
                        </ListItem>
                      </Card>
                    ))
                  )}
                </List>
              )}

              {activeTab === 1 && (
                <List>
                  {announcements.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>No announcements</Typography>
                  ) : (
                    announcements.map((ann) => (
                      <Card key={ann._id} variant="outlined" sx={{ mb: 2 }}>
                        <ListItem>
                          <ListItemText
                            primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="h6" fontWeight={600}>{ann.title}</Typography>
                              {ann.isPinned && <Chip label="PINNED" size="small" color="primary" />}
                              <Chip label={ann.priority.toUpperCase()} size="small" color={getPriorityColor(ann.priority)} />
                            </Box>}
                            secondary={<Box>
                              <Typography variant="body2" sx={{ mt: 1 }}>{ann.content}</Typography>
                              <Typography variant="caption">By: {ann.author?.name} - {format(new Date(ann.createdAt), 'PPp')}</Typography>
                            </Box>}
                          />
                        </ListItem>
                      </Card>
                    ))
                  )}
                </List>
              )}

              {activeTab === 2 && (
                <List>
                  {issues.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>No issues</Typography>
                  ) : (
                    issues.map((issue) => (
                      <Card key={issue._id} variant="outlined" sx={{ mb: 2 }}>
                        <ListItem>
                          <ListItemText
                            primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="subtitle1" fontWeight={600}>{issue.title}</Typography>
                              <Chip label={issue.status.toUpperCase()} size="small" color={getStatusColor(issue.status)} />
                              <Chip label={issue.priority.toUpperCase()} size="small" color={getPriorityColor(issue.priority)} />
                            </Box>}
                            secondary={<Box>
                              <Typography variant="body2">{issue.description}</Typography>
                              <Typography variant="caption">Reported by: {issue.reporter?.name} - {format(new Date(issue.createdAt), 'PPp')}</Typography>
                            </Box>}
                          />
                        </ListItem>
                      </Card>
                    ))
                  )}
                </List>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* New Message Dialog */}
      <Dialog open={newMessageDialog} onClose={() => setNewMessageDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Message</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Recipient IDs (comma-separated)" value={messageForm.recipientIds} onChange={(e) => setMessageForm({ ...messageForm, recipientIds: e.target.value })} sx={{ mt: 2, mb: 2 }} />
          <TextField fullWidth label="Subject" value={messageForm.subject} onChange={(e) => setMessageForm({ ...messageForm, subject: e.target.value })} sx={{ mb: 2 }} />
          <TextField fullWidth multiline rows={4} label="Message" value={messageForm.body} onChange={(e) => setMessageForm({ ...messageForm, body: e.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewMessageDialog(false)}>Cancel</Button>
          <Button onClick={handleSendMessage} variant="contained">Send</Button>
        </DialogActions>
      </Dialog>

      {/* New Announcement Dialog */}
      <Dialog open={newAnnouncementDialog} onClose={() => setNewAnnouncementDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Announcement</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Title" value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} sx={{ mt: 2, mb: 2 }} />
          <TextField fullWidth multiline rows={4} label="Content" value={announcementForm.content} onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewAnnouncementDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateAnnouncement} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      {/* New Issue Dialog */}
      <Dialog open={newIssueDialog} onClose={() => setNewIssueDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Report Issue</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Title" value={issueForm.title} onChange={(e) => setIssueForm({ ...issueForm, title: e.target.value })} sx={{ mt: 2, mb: 2 }} />
          <TextField fullWidth multiline rows={4} label="Description" value={issueForm.description} onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewIssueDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateIssue} variant="contained">Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommunicationsPage;