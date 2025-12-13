import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon
} from '@mui/icons-material';
import api from '../../../services/api';

const ApiKeyManagement = () => {
  const [apiKeys, setApiKeys] = useState([]);
  const [createDialog, setCreateDialog] = useState(false);
  const [newKey, setNewKey] = useState({ name: '', permissions: { read: true, write: false } });
  const [createdKey, setCreatedKey] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchApiKeys();
  }, []);

  const fetchApiKeys = async () => {
    try {
      const response = await api.get('/superadmin/api-keys');
      setApiKeys(response.data.data);
    } catch (err) {
      setError('Failed to load API keys');
    }
  };

  const handleCreate = async () => {
    try {
      const permissions = Object.keys(newKey.permissions).filter(k => newKey.permissions[k]);
      const response = await api.post('/superadmin/api-keys', {
        name: newKey.name,
        permissions
      });
      setCreatedKey(response.data.data);
      setSuccess('API key created successfully');
      fetchApiKeys();
    } catch (err) {
      setError('Failed to create API key');
    }
  };

  const handleRevoke = async (id) => {
    if (!window.confirm('Are you sure you want to revoke this API key?')) return;
    try {
      await api.delete(`/superadmin/api-keys/${id}`);
      setSuccess('API key revoked successfully');
      fetchApiKeys();
    } catch (err) {
      setError('Failed to revoke API key');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setSuccess('API key copied to clipboard');
  };

  return (
    <Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">API Keys</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setCreateDialog(true)}
            >
              Create API Key
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Key</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Last Used</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Permissions</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {apiKeys.map((key) => (
                  <TableRow key={key.id}>
                    <TableCell>{key.name}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {key.key}
                        </Typography>
                        <IconButton size="small" onClick={() => copyToClipboard(key.key)}>
                          <CopyIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                    <TableCell>{new Date(key.created).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : 'Never'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={key.status}
                        color={key.status === 'active' ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{key.permissions.join(', ')}</TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRevoke(key.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={createDialog} onClose={() => setCreateDialog(false)}>
        <DialogTitle>Create API Key</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Name"
            value={newKey.name}
            onChange={(e) => setNewKey({ ...newKey, name: e.target.value })}
            sx={{ mt: 2, mb: 2 }}
          />
          <Typography variant="subtitle2" gutterBottom>Permissions:</Typography>
          <FormControlLabel
            control={
              <Checkbox
                checked={newKey.permissions.read}
                onChange={(e) => setNewKey({
                  ...newKey,
                  permissions: { ...newKey.permissions, read: e.target.checked }
                })}
              />
            }
            label="Read"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={newKey.permissions.write}
                onChange={(e) => setNewKey({
                  ...newKey,
                  permissions: { ...newKey.permissions, write: e.target.checked }
                })}
              />
            }
            label="Write"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Create</Button>
        </DialogActions>
      </Dialog>

      {/* Created Key Dialog */}
      <Dialog open={!!createdKey} onClose={() => setCreatedKey(null)}>
        <DialogTitle>API Key Created</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Save this key securely. It won't be shown again!
          </Alert>
          <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1, fontFamily: 'monospace' }}>
            {createdKey?.key}
          </Box>
          <Button
            fullWidth
            startIcon={<CopyIcon />}
            onClick={() => copyToClipboard(createdKey?.key)}
            sx={{ mt: 2 }}
          >
            Copy to Clipboard
          </Button>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setCreatedKey(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ApiKeyManagement;
