import React, { useState, useEffect } from 'react';
import { 
  Button, 
  Accordion, 
  AccordionSummary, 
  AccordionDetails, 
  Divider,
  CircularProgress,
  Alert
} from '@mui/material';
import { 
  Add, 
  ExpandMore, 
  CalendarMonth,
  EmojiEvents
} from '@mui/icons-material';
import StatusBadge from '../../../components/common/StatusBadge';
import { useLeague } from '../../../context/LeagueContext';
import api from '../../../services/api';

const Fixtures = () => {
  const { selectedLeague } = useLeague();
  const [loading, setLoading] = useState(false);
  const [schedule, setSchedule] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState('');

  useEffect(() => {
    if (selectedLeague) {
      fetchSeasons();
    }
  }, [selectedLeague]);

  useEffect(() => {
    if (selectedSeason && selectedLeague) {
      fetchSchedule();
    }
  }, [selectedLeague, selectedSeason]);

  const fetchSeasons = async () => {
    try {
      // In a real app, this API endpoint exists
      // const response = await api.get(`/seasons?league=${selectedLeague._id}`);
      // setSeasons(response.data.data);
      
      // Mock Data
      const mockSeasons = [
          { _id: 's1', name: '2024/2025', status: 'active' },
          { _id: 's2', name: '2023/2024', status: 'completed' },
      ];
      setSeasons(mockSeasons);
      setSelectedSeason(mockSeasons[0]._id);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      // const response = await api.get(`/league-admin/${selectedLeague._id}/schedule?seasonId=${selectedSeason}`);
      // setSchedule(response.data.data);
      
      // Mock Schedule Data derived from backup logic
      await new Promise(r => setTimeout(r, 600));
      setSchedule({
        total: 120,
        byRound: {
            '1': [
                { _id: 'f1', homeTeam: { name: 'Zesco United' }, awayTeam: { name: 'Nkana FC' }, scheduledDate: '2025-12-20T15:00:00', status: 'Upcoming', venue: 'Levy Mwanawasa', division: { name: 'Premier League' } },
                { _id: 'f2', homeTeam: { name: 'Power Dynamos' }, awayTeam: { name: 'Forest Rangers' }, scheduledDate: '2025-12-20T13:00:00', status: 'Upcoming', venue: 'Arthur Davies', division: { name: 'Premier League' } }
            ],
            '2': [
                { _id: 'f3', homeTeam: { name: 'Red Arrows' }, awayTeam: { name: 'Green Buffaloes' }, scheduledDate: '2025-12-27T15:00:00', status: 'Scheduled', venue: 'Nkoloma', division: { name: 'Premier League' } }
            ]
        }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedLeague) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Fixture Schedule</h1>
          <p className="text-muted-foreground">{selectedLeague.name} Match Center</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
            <select 
                value={selectedSeason}
                onChange={(e) => setSelectedSeason(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            >
                {seasons.map(s => (
                    <option key={s._id} value={s._id}>{s.name} ({s.status})</option>
                ))}
            </select>
            <Button variant="outlined" className="border-border text-foreground">Auto-Generate</Button>
            <Button variant="contained" startIcon={<Add />} className="bg-primary hover:bg-primary/90 text-primary-foreground">Create Match</Button>
        </div>
      </div>

      {loading ? (
          <div className="flex justify-center p-12"><CircularProgress /></div>
      ) : (
          <div className="space-y-4">
              {schedule?.byRound ? (
                  Object.entries(schedule.byRound).map(([round, fixtures]) => (
                    <Accordion key={round} defaultExpanded className="bg-card border border-border shadow-sm rounded-lg overflow-hidden before:hidden">
                        <AccordionSummary expandIcon={<ExpandMore className="text-muted-foreground" />} className="bg-muted/30 border-b border-border min-h-[56px]">
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-primary/10 rounded-md">
                                    <EmojiEvents className="h-4 w-4 text-primary" />
                                </div>
                                <span className="font-semibold text-foreground">Round {round}</span>
                                <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-border">
                                    {fixtures.length} matches
                                </span>
                            </div>
                        </AccordionSummary>
                        <AccordionDetails className="p-0">
                            <div className="divide-y divide-border">
                                {fixtures.map((fixture) => (
                                    <div key={fixture._id} className="p-4 hover:bg-muted/20 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        {/* Match Info */}
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className="flex flex-col items-center min-w-[60px] text-center">
                                                <span className="text-xs font-bold text-muted-foreground uppercase">
                                                    {new Date(fixture.scheduledDate).toLocaleDateString(undefined, { month: 'short' })}
                                                </span>
                                                <span className="text-xl font-bold text-foreground leading-none">
                                                    {new Date(fixture.scheduledDate).getDate()}
                                                </span>
                                                <span className="text-xs text-muted-foreground mt-1">
                                                    {new Date(fixture.scheduledDate).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-1">
                                                    <span className="font-semibold text-foreground text-lg">{fixture.homeTeam.name}</span>
                                                    <span className="text-muted-foreground text-sm">vs</span>
                                                    <span className="font-semibold text-foreground text-lg">{fixture.awayTeam.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <CalendarMonth className="h-3 w-3" />
                                                    {fixture.venue}
                                                    <span className="w-1 h-1 rounded-full bg-border"></span>
                                                    {fixture.division.name}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Status & Actions */}
                                        <div className="flex items-center gap-4 md:justify-end">
                                            <StatusBadge status={fixture.status} />
                                            <Button size="small" variant="outlined" className="text-xs border-border text-muted-foreground hover:text-primary hover:border-primary">
                                                Manage
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </AccordionDetails>
                    </Accordion>
                  ))
              ) : (
                  <Alert severity="info" className="bg-muted/50 border border-border text-foreground">
                      No schedule found for this season. Click "Auto-Generate" to create a fixture list.
                  </Alert>
              )}
          </div>
      )}
    </div>
  );
};

export default Fixtures;
