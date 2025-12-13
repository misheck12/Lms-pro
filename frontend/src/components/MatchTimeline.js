import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineOppositeContent,
  Chip,
  Paper
} from '@mui/material';
import {
  SportsSoccer as GoalIcon,
  Style as CardIcon,
  SwapHoriz as SubIcon,
  LocalHospital as InjuryIcon
} from '@mui/icons-material';
import api from '../services/api';

const MatchTimeline = ({ fixtureId }) => {
  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimeline();
  }, [fixtureId]);

  const fetchTimeline = async () => {
    try {
      const response = await api.get(`/fixtures/${fixtureId}/timeline`);
      setTimeline(response.data.data);
    } catch (err) {
      console.error('Failed to fetch timeline');
    } finally {
      setLoading(false);
    }
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'goal':
      case 'penalty_goal':
      case 'own_goal':
        return <GoalIcon />;
      case 'yellow_card':
      case 'red_card':
        return <CardIcon />;
      case 'substitution':
        return <SubIcon />;
      case 'injury':
        return <InjuryIcon />;
      default:
        return <GoalIcon />;
    }
  };

  const getEventColor = (type) => {
    if (type.includes('goal')) return 'success';
    if (type === 'red_card') return 'error';
    if (type === 'yellow_card') return 'warning';
    if (type === 'substitution') return 'info';
    return 'grey';
  };

  const formatEventText = (event) => {
    const playerName = event.player
      ? `${event.player.firstName} ${event.player.lastName}`
      : 'Unknown';

    switch (event.type) {
      case 'goal':
        return `⚽ Goal by ${playerName}${event.assistedBy ? ` (assist: ${event.assistedBy.firstName} ${event.assistedBy.lastName})` : ''}`;
      case 'penalty_goal':
        return `⚽ Penalty goal by ${playerName}`;
      case 'own_goal':
        return `Own goal by ${playerName}`;
      case 'yellow_card':
        return `🟨 Yellow card - ${playerName}`;
      case 'red_card':
        return `🟥 Red card - ${playerName}`;
      case 'substitution':
        return `🔄 ${playerName} in${event.playerOut ? ` for ${event.playerOut.firstName} ${event.playerOut.lastName}` : ''}`;
      default:
        return event.type.replace(/_/g, ' ');
    }
  };

  if (loading) return <Typography>Loading timeline...</Typography>;
  if (!timeline) return <Typography>No timeline data available</Typography>;

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Match Timeline
        </Typography>
        
        {/* Score Display */}
        <Paper sx={{ p: 2, mb: 3, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 3 }}>
            <Box>
              <Typography variant="h6">{timeline.fixture.homeTeam.name}</Typography>
            </Box>
            <Box>
              <Typography variant="h3">
                {timeline.fixture.result.homeScore} - {timeline.fixture.result.awayScore}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                HT: {timeline.fixture.result.halfTimeHomeScore} - {timeline.fixture.result.halfTimeAwayScore}
              </Typography>
            </Box>
            <Box>
              <Typography variant="h6">{timeline.fixture.awayTeam.name}</Typography>
            </Box>
          </Box>
        </Paper>

        {/* Timeline */}
        {timeline.timeline && timeline.timeline.length > 0 ? (
          <Timeline position="alternate">
            {timeline.timeline.map((event, index) => (
              <TimelineItem key={event._id || index}>
                <TimelineOppositeContent color="text.secondary">
                  <Chip
                    label={`${event.minute}'${event.addedTime ? `+${event.addedTime}` : ''}`}
                    size="small"
                    color={getEventColor(event.type)}
                  />
                </TimelineOppositeContent>
                <TimelineSeparator>
                  <TimelineDot color={getEventColor(event.type)}>
                    {getEventIcon(event.type)}
                  </TimelineDot>
                  {index < timeline.timeline.length - 1 && <TimelineConnector />}
                </TimelineSeparator>
                <TimelineContent>
                  <Paper elevation={3} sx={{ p: 2 }}>
                    <Typography variant="body1">
                      {formatEventText(event)}
                    </Typography>
                    {event.additionalInfo && (
                      <Typography variant="body2" color="text.secondary">
                        {event.additionalInfo}
                      </Typography>
                    )}
                  </Paper>
                </TimelineContent>
              </TimelineItem>
            ))}
          </Timeline>
        ) : (
          <Typography color="text.secondary" align="center">
            No events recorded for this match
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default MatchTimeline;
