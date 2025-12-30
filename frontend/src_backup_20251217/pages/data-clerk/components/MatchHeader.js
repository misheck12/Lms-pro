import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  Divider
} from '@mui/material';
import {
  Stadium as VenueIcon,
  CalendarMonth as DateIcon,
  SportsScore as RefereeIcon
} from '@mui/icons-material';
import { format } from 'date-fns';

const MatchHeader = ({ fixture }) => {
  return (
    <Card sx={{ mb: 2, bgcolor: 'primary.main', color: 'white' }}>
      <CardContent>
        {/* Teams and Score */}
        <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Grid item xs={5}>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="h5" fontWeight={700}>
                {fixture.homeTeam?.name}
              </Typography>
            </Box>
          </Grid>
          
          <Grid item xs={2}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h3" fontWeight={700}>
                {fixture.result?.homeScore || 0} - {fixture.result?.awayScore || 0}
              </Typography>
              {fixture.result?.halfTimeHomeScore !== undefined && (
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  HT: {fixture.result.halfTimeHomeScore} - {fixture.result.halfTimeAwayScore}
                </Typography>
              )}
            </Box>
          </Grid>
          
          <Grid item xs={5}>
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="h5" fontWeight={700}>
                {fixture.awayTeam?.name}
              </Typography>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)', my: 2 }} />

        {/* Match Details */}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <DateIcon fontSize="small" />
              <Box>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  Date & Time
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {format(new Date(fixture.scheduledDate), 'PPp')}
                </Typography>
              </Box>
            </Box>
          </Grid>

          {fixture.venue?.name && (
            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <VenueIcon fontSize="small" />
                <Box>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    Venue
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {fixture.venue.name}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          )}

          {fixture.referee && (
            <Grid item xs={12} sm={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <RefereeIcon fontSize="small" />
                <Box>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    Referee
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {fixture.referee.name}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          )}
        </Grid>

        {/* League and Division */}
        <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
          {fixture.league && (
            <Chip
              label={fixture.league.name}
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
            />
          )}
          {fixture.division && (
            <Chip
              label={fixture.division.name}
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
            />
          )}
          <Chip
            label={`Round ${fixture.round || 1}`}
            size="small"
            sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
          />
        </Box>
      </CardContent>
    </Card>
  );
};

export default MatchHeader;
