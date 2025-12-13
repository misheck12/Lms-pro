import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Chip,
  Box,
  Typography,
  Divider
} from '@mui/material';
import { format } from 'date-fns';

const MatchSelector = ({ matches, selectedMatch, onSelectMatch }) => {
  const getStatusColor = (status) => {
    const colors = {
      live: 'error',
      scheduled: 'primary',
      completed: 'success',
      postponed: 'warning'
    };
    return colors[status] || 'default';
  };

  const getStatusLabel = (status) => {
    if (status === 'live') return 'LIVE';
    return status.toUpperCase();
  };

  return (
    <List sx={{ p: 0 }}>
      {matches.map((match, index) => (
        <Box key={match._id}>
          <ListItemButton
            selected={selectedMatch === match._id}
            onClick={() => onSelectMatch(match._id)}
            sx={{
              borderRadius: 1,
              mb: 1,
              '&.Mui-selected': {
                bgcolor: 'primary.light',
                '&:hover': {
                  bgcolor: 'primary.light'
                }
              }
            }}
          >
            <ListItemText
              primary={
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" fontWeight={600}>
                      {match.homeTeam?.name}
                    </Typography>
                    {match.status === 'live' && (
                      <Typography variant="h6" fontWeight={700}>
                        {match.result?.homeScore || 0}
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" fontWeight={600}>
                      {match.awayTeam?.name}
                    </Typography>
                    {match.status === 'live' && (
                      <Typography variant="h6" fontWeight={700}>
                        {match.result?.awayScore || 0}
                      </Typography>
                    )}
                  </Box>
                </Box>
              }
              secondary={
                <Box sx={{ mt: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    {format(new Date(match.scheduledDate), 'PPp')}
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={getStatusLabel(match.status)}
                      size="small"
                      color={getStatusColor(match.status)}
                      sx={{ mr: 1 }}
                    />
                    {match.league && (
                      <Chip
                        label={match.league.name}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>
                </Box>
              }
            />
          </ListItemButton>
          {index < matches.length - 1 && <Divider sx={{ my: 1 }} />}
        </Box>
      ))}
    </List>
  );
};

export default MatchSelector;
