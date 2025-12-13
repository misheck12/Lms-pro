import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Divider,
  Rating,
  Chip
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Star as StarIcon
} from '@mui/icons-material';
import axios from 'axios';

const PerformanceFeedback = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/referee-dashboard/feedback', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFeedback(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch feedback');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!feedback) return null;

  const { performanceStats, ratings } = feedback;

  return (
    <Box>
      {/* Performance Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Overall Performance
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <StarIcon sx={{ fontSize: 40, color: 'warning.main', mr: 1 }} />
                <Typography variant="h3" fontWeight={700}>
                  {performanceStats.averageRating?.toFixed(1) || 'N/A'}
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ ml: 1 }}>
                  / 5.0
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Based on {ratings.length} ratings
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Match Statistics
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Matches Officiated
                  </Typography>
                  <Typography variant="h5" fontWeight={600}>
                    {performanceStats.matchesOfficiated || 0}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Yellow Cards
                  </Typography>
                  <Typography variant="h5" fontWeight={600}>
                    {performanceStats.yellowCardsIssued || 0}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Red Cards
                  </Typography>
                  <Typography variant="h5" fontWeight={600}>
                    {performanceStats.redCardsIssued || 0}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Penalties Awarded
                  </Typography>
                  <Typography variant="h5" fontWeight={600}>
                    {performanceStats.penaltiesAwarded || 0}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Ratings */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Recent Match Ratings
          </Typography>

          {ratings.length === 0 ? (
            <Alert severity="info">No ratings received yet</Alert>
          ) : (
            <List>
              {ratings.map((rating, index) => (
                <Box key={index}>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body1">
                            {rating.fixture.homeTeam} vs {rating.fixture.awayTeam}
                          </Typography>
                          <Rating value={rating.rating.rating} readOnly size="small" />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(rating.fixture.date).toLocaleDateString()}
                          </Typography>
                          {rating.rating.comment && (
                            <Typography variant="body2" sx={{ mt: 1 }}>
                              {rating.rating.comment}
                            </Typography>
                          )}
                          {rating.rating.categories && (
                            <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              {Object.entries(rating.rating.categories).map(([key, value]) => (
                                <Chip
                                  key={key}
                                  label={`${key}: ${value}/5`}
                                  size="small"
                                  variant="outlined"
                                />
                              ))}
                            </Box>
                          )}
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < ratings.length - 1 && <Divider />}
                </Box>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default PerformanceFeedback;
