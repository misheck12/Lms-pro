import { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Alert,
  Grid,
  TextField,
  Button,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  ExpandMore as ExpandIcon,
  Save as SaveIcon
} from '@mui/icons-material';

const PlayerPerformance = ({ fixture, lineups, onUpdate }) => {
  const [success, setSuccess] = useState('');
  const [playerMetrics, setPlayerMetrics] = useState({});

  const handleMetricChange = (playerId, metric, value) => {
    setPlayerMetrics(prev => ({
      ...prev,
      [playerId]: {
        ...prev[playerId],
        [metric]: parseFloat(value) || 0
      }
    }));
  };

  const handleSave = () => {
    setSuccess('Player performance metrics saved (feature in development)');
    // This would integrate with a PlayerPerformance model in production
  };

  const MetricField = ({ label, playerId, metric, max = 100, step = 1 }) => (
    <Grid item xs={6} sm={4} md={3}>
      <TextField
        fullWidth
        label={label}
        type="number"
        value={playerMetrics[playerId]?.[metric] || 0}
        onChange={(e) => handleMetricChange(playerId, metric, e.target.value)}
        inputProps={{ min: 0, max, step }}
        size="small"
      />
    </Grid>
  );

  const PlayerMetricsSection = ({ team, players }) => (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          {team.name} - Player Performance
        </Typography>

        {players && players.length > 0 ? (
          players.map((player, index) => (
            <Accordion key={player._id || index}>
              <AccordionSummary expandIcon={<ExpandIcon />}>
                <Typography fontWeight={600}>
                  {player.name} - {player.position}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <MetricField
                    label="Rating (1-10)"
                    playerId={player._id}
                    metric="rating"
                    max={10}
                    step={0.1}
                  />
                  <MetricField
                    label="Distance (km)"
                    playerId={player._id}
                    metric="distance"
                    max={20}
                    step={0.1}
                  />
                  <MetricField
                    label="Tackles"
                    playerId={player._id}
                    metric="tackles"
                    max={50}
                  />
                  <MetricField
                    label="Duels Won"
                    playerId={player._id}
                    metric="duelsWon"
                    max={50}
                  />
                  <MetricField
                    label="Key Passes"
                    playerId={player._id}
                    metric="keyPasses"
                    max={30}
                  />
                  <MetricField
                    label="Crosses"
                    playerId={player._id}
                    metric="crosses"
                    max={30}
                  />
                  <MetricField
                    label="Dribbles"
                    playerId={player._id}
                    metric="dribbles"
                    max={30}
                  />
                  <MetricField
                    label="Interceptions"
                    playerId={player._id}
                    metric="interceptions"
                    max={30}
                  />
                  <MetricField
                    label="Clearances"
                    playerId={player._id}
                    metric="clearances"
                    max={30}
                  />
                  <MetricField
                    label="Shots"
                    playerId={player._id}
                    metric="shots"
                    max={20}
                  />
                  <MetricField
                    label="Pass Accuracy %"
                    playerId={player._id}
                    metric="passAccuracy"
                    max={100}
                    step={0.1}
                  />
                  <MetricField
                    label="Aerial Duels Won"
                    playerId={player._id}
                    metric="aerialDuels"
                    max={30}
                  />
                </Grid>
              </AccordionDetails>
            </Accordion>
          ))
        ) : (
          <Alert severity="info">No lineup available for this team</Alert>
        )}
      </CardContent>
    </Card>
  );

  // Get players from lineups or team rosters
  const homeLineup = lineups?.find(l => l.team._id === fixture.homeTeam._id);
  const awayLineup = lineups?.find(l => l.team._id === fixture.awayTeam._id);

  const homePlayers = homeLineup?.startingXI?.map(p => p.player) || [];
  const awayPlayers = awayLineup?.startingXI?.map(p => p.player) || [];

  return (
    <Box>
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <Alert severity="info" sx={{ mb: 3 }}>
        Player performance metrics are currently in development. This feature will integrate with
        advanced analytics and player tracking systems.
      </Alert>

      <PlayerMetricsSection team={fixture.homeTeam} players={homePlayers} />
      <PlayerMetricsSection team={fixture.awayTeam} players={awayPlayers} />

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<SaveIcon />}
          onClick={handleSave}
        >
          Save Player Metrics
        </Button>
      </Box>
    </Box>
  );
};

export default PlayerPerformance;
