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
  IconButton
} from '@mui/material';
import {
  Backup as BackupIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import api from '../../../services/api';

const BackupManagement = () => {
  const [backupInfo, setBackupInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchBackupInfo();
  }, []);

  const fetchBackupInfo = async () => {
    try {
      const response = await api.get('/superadmin/backup/info');
      setBackupInfo(response.data.data);
    } catch (err) {
      setError('Failed to load backup information');
    }
  };

  const handleCreateBackup = async () => {
    setLoading(true);
    try {
      await api.post('/superadmin/backup/create');
      setSuccess('Backup initiated successfully');
      fetchBackupInfo();
    } catch (err) {
      setError('Failed to create backup');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Backup Management</Typography>
            <Box>
              <IconButton onClick={fetchBackupInfo}>
                <RefreshIcon />
              </IconButton>
              <Button
                variant="contained"
                startIcon={<BackupIcon />}
                onClick={handleCreateBackup}
                disabled={loading}
              >
                Create Backup
              </Button>
            </Box>
          </Box>

          {backupInfo && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Last Backup: {new Date(backupInfo.lastBackup?.date).toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Next Scheduled: {new Date(backupInfo.nextScheduled).toLocaleString()}
              </Typography>
            </Box>
          )}

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Filename</TableCell>
                  <TableCell>Size</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {backupInfo?.backups.map((backup) => (
                  <TableRow key={backup.id}>
                    <TableCell>{backup.filename}</TableCell>
                    <TableCell>{backup.size}</TableCell>
                    <TableCell>{new Date(backup.date).toLocaleString()}</TableCell>
                    <TableCell>
                      <Chip label={backup.type} size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={backup.status}
                        color={backup.status === 'completed' ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton size="small">
                        <DownloadIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default BackupManagement;
