import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Divider
} from '@mui/material';
import {
  Description as DocumentIcon,
  VideoLibrary as VideoIcon,
  School as SchoolIcon,
  Add as AddIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3';
import axios from 'axios';
import { format, isBefore } from 'date-fns';

const CertificationMaterials = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [data, setData] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [newCert, setNewCert] = useState({
    name: '',
    issuedBy: '',
    issueDate: null,
    expiryDate: null,
    certificateNumber: ''
  });

  useEffect(() => {
    fetchCertifications();
  }, []);

  const fetchCertifications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/referee-dashboard/certifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch certifications');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCertification = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/referee-dashboard/certifications',
        newCert,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setSuccess('Certification added successfully');
      setOpenDialog(false);
      setNewCert({
        name: '',
        issuedBy: '',
        issueDate: null,
        expiryDate: null,
        certificateNumber: ''
      });
      fetchCertifications();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add certification');
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'video':
        return <VideoIcon />;
      case 'document':
        return <DocumentIcon />;
      default:
        return <SchoolIcon />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !data) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!data) return null;

  const { licenseInfo, certifications, trainingMaterials } = data;

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* License Information */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  License Information
                </Typography>
                {licenseInfo ? (
                  <Box>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">
                          License Number
                        </Typography>
                        <Typography variant="body1" fontWeight={600}>
                          {licenseInfo.licenseNumber || 'Not set'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">
                          Level
                        </Typography>
                        <Chip
                          label={licenseInfo.level || 'Not set'}
                          color="primary"
                          size="small"
                        />
                      </Grid>
                      {licenseInfo.issueDate && (
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Issue Date
                          </Typography>
                          <Typography variant="body1">
                            {format(new Date(licenseInfo.issueDate), 'PP')}
                          </Typography>
                        </Grid>
                      )}
                      {licenseInfo.expiryDate && (
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Expiry Date
                          </Typography>
                          <Typography
                            variant="body1"
                            color={
                              isBefore(new Date(licenseInfo.expiryDate), new Date())
                                ? 'error'
                                : 'inherit'
                            }
                          >
                            {format(new Date(licenseInfo.expiryDate), 'PP')}
                          </Typography>
                        </Grid>
                      )}
                    </Grid>
                  </Box>
                ) : (
                  <Alert severity="info">No license information available</Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Certifications */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" fontWeight={600}>
                    Certifications
                  </Typography>
                  <Button
                    startIcon={<AddIcon />}
                    onClick={() => setOpenDialog(true)}
                    size="small"
                  >
                    Add
                  </Button>
                </Box>

                {certifications && certifications.length > 0 ? (
                  <List>
                    {certifications.map((cert, index) => (
                      <Box key={index}>
                        <ListItem sx={{ px: 0 }}>
                          <ListItemIcon>
                            <CheckIcon color="success" />
                          </ListItemIcon>
                          <ListItemText
                            primary={cert.name}
                            secondary={
                              <Box>
                                <Typography variant="caption" color="text.secondary">
                                  Issued by: {cert.issuedBy}
                                </Typography>
                                <br />
                                {cert.expiryDate && (
                                  <Typography
                                    variant="caption"
                                    color={
                                      isBefore(new Date(cert.expiryDate), new Date())
                                        ? 'error'
                                        : 'text.secondary'
                                    }
                                  >
                                    Expires: {format(new Date(cert.expiryDate), 'PP')}
                                  </Typography>
                                )}
                              </Box>
                            }
                          />
                        </ListItem>
                        {index < certifications.length - 1 && <Divider />}
                      </Box>
                    ))}
                  </List>
                ) : (
                  <Alert severity="info">No certifications added</Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Training Materials */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Training Materials
                </Typography>

                {trainingMaterials && trainingMaterials.length > 0 ? (
                  <Grid container spacing={2}>
                    {trainingMaterials.map((material) => (
                      <Grid item xs={12} sm={6} md={4} key={material.id}>
                        <Card variant="outlined">
                          <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              {getTypeIcon(material.type)}
                              <Chip
                                label={material.category}
                                size="small"
                                sx={{ ml: 'auto' }}
                              />
                            </Box>
                            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                              {material.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Uploaded: {format(new Date(material.uploadedDate), 'PP')}
                            </Typography>
                            <Button
                              fullWidth
                              variant="outlined"
                              size="small"
                              sx={{ mt: 2 }}
                              onClick={() => window.open(material.url, '_blank')}
                            >
                              View Material
                            </Button>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                ) : (
                  <Alert severity="info">No training materials available</Alert>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Add Certification Dialog */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Add Certification</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField
                fullWidth
                label="Certification Name"
                value={newCert.name}
                onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
              />
              <TextField
                fullWidth
                label="Issued By"
                value={newCert.issuedBy}
                onChange={(e) => setNewCert({ ...newCert, issuedBy: e.target.value })}
              />
              <TextField
                fullWidth
                label="Certificate Number"
                value={newCert.certificateNumber}
                onChange={(e) => setNewCert({ ...newCert, certificateNumber: e.target.value })}
              />
              <DatePicker
                label="Issue Date"
                value={newCert.issueDate}
                onChange={(date) => setNewCert({ ...newCert, issueDate: date })}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
              <DatePicker
                label="Expiry Date"
                value={newCert.expiryDate}
                onChange={(date) => setNewCert({ ...newCert, expiryDate: date })}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button onClick={handleAddCertification} variant="contained">
              Add Certification
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default CertificationMaterials;
