import { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Tabs, Tab, List, ListItem, ListItemText, Chip, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert, CircularProgress, Grid } from '@mui/material';
import { CheckCircle, Cancel, Pending, Assignment, Approval, SwapHoriz } from '@mui/icons-material';
import axios from 'axios';
import { format } from 'date-fns';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';

const WorkflowsPage = () => {
  const { hasRole } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [workflows, setWorkflows] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [actionDialog, setActionDialog] = useState({ open: false, type: '', workflowId: '' });
  const [actionComment, setActionComment] = useState('');

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/workflows/my-workflows', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWorkflows(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch workflows');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    try {
      const token = localStorage.getItem('token');
      const { type, workflowId } = actionDialog;
      let url = '';
      const body = type.includes('reject') ? { reason: actionComment } : { comment: actionComment };

      switch (type) {
        case 'accept-referee': url = `/api/workflows/${workflowId}/referee-assignment/accept`; break;
        case 'reject-referee': url = `/api/workflows/${workflowId}/referee-assignment/reject`; break;
        case 'approve-result': url = `/api/workflows/${workflowId}/match-result/approve`; break;
        case 'reject-result': url = `/api/workflows/${workflowId}/match-result/reject`; break;
        case 'approve-transfer': url = `/api/workflows/${workflowId}/player-transfer/approve`; break;
        case 'reject-transfer': url = `/api/workflows/${workflowId}/player-transfer/reject`; break;
        default: return;
      }

      await axios.put(url, body, { headers: { Authorization: `Bearer ${token}` } });
      setSuccess('Action completed successfully');
      setActionDialog({ open: false, type: '', workflowId: '' });
      setActionComment('');
      fetchWorkflows();
    } catch (err) {
      setError(err.response?.data?.error || 'Action failed');
    }
  };

  const getStatusColor = (status) => {
    const colors = { pending: 'warning', approved: 'success', rejected: 'error', completed: 'info' };
    return colors[status] || 'default';
  };

  const getTypeIcon = (type) => {
    const icons = { referee_assignment: <Assignment />, match_result_approval: <Approval />, player_transfer: <SwapHoriz /> };
    return icons[type] || <Pending />;
  };

  const filterWorkflows = (status) => {
    if (status === 'all') return workflows;
    return workflows.filter(w => w.status === status);
  };

  const renderWorkflowActions = (workflow) => {
    if (workflow.status !== 'pending') return null;

    if (workflow.type === 'referee_assignment' && hasRole(ROLES.REFEREE)) {
      return (
        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
          <Button size="small" variant="contained" color="success" onClick={() => setActionDialog({ open: true, type: 'accept-referee', workflowId: workflow._id })}>Accept</Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setActionDialog({ open: true, type: 'reject-referee', workflowId: workflow._id })}>Reject</Button>
        </Box>
      );
    }

    if (workflow.type === 'match_result_approval' && hasRole(ROLES.LEAGUE_MANAGER)) {
      return (
        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
          <Button size="small" variant="contained" color="success" onClick={() => setActionDialog({ open: true, type: 'approve-result', workflowId: workflow._id })}>Approve</Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setActionDialog({ open: true, type: 'reject-result', workflowId: workflow._id })}>Reject</Button>
        </Box>
      );
    }

    if (workflow.type === 'player_transfer' && hasRole(ROLES.LEAGUE_ADMIN)) {
      return (
        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
          <Button size="small" variant="contained" color="success" onClick={() => setActionDialog({ open: true, type: 'approve-transfer', workflowId: workflow._id })}>Approve</Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setActionDialog({ open: true, type: 'reject-transfer', workflowId: workflow._id })}>Reject</Button>
        </Box>
      );
    }

    return null;
  };

  const renderWorkflowDetails = (workflow) => {
    if (workflow.type === 'referee_assignment') {
      return `Referee Assignment - ${workflow.refereeAssignment?.referee?.name || 'N/A'}`;
    }
    if (workflow.type === 'match_result_approval') {
      return `Match Result Approval - Score: ${workflow.matchResultApproval?.result?.homeScore || 0}-${workflow.matchResultApproval?.result?.awayScore || 0}`;
    }
    if (workflow.type === 'player_transfer') {
      return `Player Transfer - ${workflow.playerTransfer?.playerName || 'N/A'}`;
    }
    return workflow.type;
  };

  const tabWorkflows = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' }
  ];

  return (
    <Box>
      <Typography variant="h4" fontWeight={600} gutterBottom>Workflows</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>Manage multi-role workflows and approvals</Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Card>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          {tabWorkflows.map((tab, i) => <Tab key={i} label={tab.label} />)}
        </Tabs>

        <CardContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>
          ) : filterWorkflows(tabWorkflows[activeTab].value).length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>No workflows found</Typography>
          ) : (
            <List>
              {filterWorkflows(tabWorkflows[activeTab].value).map((workflow) => (
                <Card key={workflow._id} variant="outlined" sx={{ mb: 2 }}>
                  <ListItem>
                    <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>{getTypeIcon(workflow.type)}</Box>
                    <ListItemText
                      primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle1" fontWeight={600}>{renderWorkflowDetails(workflow)}</Typography>
                        <Chip label={workflow.status.toUpperCase()} size="small" color={getStatusColor(workflow.status)} />
                      </Box>}
                      secondary={<Box>
                        <Typography variant="body2">Initiated by: {workflow.initiator?.name || 'N/A'}</Typography>
                        <Typography variant="caption">{format(new Date(workflow.createdAt), 'PPp')}</Typography>
                        {renderWorkflowActions(workflow)}
                      </Box>}
                    />
                  </ListItem>
                </Card>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      <Dialog open={actionDialog.open} onClose={() => setActionDialog({ open: false, type: '', workflowId: '' })} maxWidth="sm" fullWidth>
        <DialogTitle>{actionDialog.type.includes('reject') ? 'Reject Workflow' : 'Approve Workflow'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline rows={3} label={actionDialog.type.includes('reject') ? 'Reason (required)' : 'Comment (optional)'} value={actionComment} onChange={(e) => setActionComment(e.target.value)} sx={{ mt: 2 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionDialog({ open: false, type: '', workflowId: '' })}>Cancel</Button>
          <Button onClick={handleAction} variant="contained" disabled={actionDialog.type.includes('reject') && !actionComment}>Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default WorkflowsPage;