import React, { useState, useEffect } from 'react';
import { 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Box,
  Button,
  CircularProgress,
  Alert
} from '@mui/material';
import { 
  TrendingUp, 
  Groups, 
  CalendarMonth, 
  AttachMoney,
} from '@mui/icons-material';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import StatusBadge from '../../../components/common/StatusBadge';
import { useLeague } from '../../../context/LeagueContext';
import api from '../../../services/api';

const Overview = () => {
  const { selectedLeague } = useLeague();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    if (selectedLeague) {
      fetchOverview();
    }
  }, [selectedLeague]);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      setError(null);
      // Actual API endpoint based on backup
      // const response = await api.get(`/league-admin/${selectedLeague._id}/overview`);
      // setData(response.data.data);
      
      // Simulating API call with the structure from backup to match UI
      await new Promise(r => setTimeout(r, 800));
      const mockData = {
          stats: {
             teams: { total: 24, active: 22, change: '+12%' },
             fixtures: { total: 156, completed: 89, active: 12, change: 'This Week' },
             financial: { revenue: '45.2K', change: '+8.2%' },
             attendance: { avg: '3,450', change: '+5%' }
          },
          chartData: [
            { name: 'GW 1', goals: 24, attendance: 2400 },
            { name: 'GW 2', goals: 31, attendance: 3100 },
            { name: 'GW 3', goals: 22, attendance: 2900 },
            { name: 'GW 4', goals: 28, attendance: 3400 },
            { name: 'GW 5', goals: 35, attendance: 4100 },
            { name: 'GW 6', goals: 29, attendance: 3800 },
          ],
          recentActivity: [
            { id: 1, type: 'Match', msg: 'Zesco Utd vs Power Dynamos ended 2-1', time: '2h ago', status: 'Completed' },
            { id: 2, type: 'Team', msg: 'Nkana FC updated squad list', time: '5h ago', status: 'Verified' },
            { id: 3, type: 'Finance', msg: 'Forest Rangers paid league fees', time: '1d ago', status: 'Approved' },
            { id: 4, type: 'System', msg: 'Week 7 fixtures generated automatically', time: '1d ago', status: 'System' },
          ]
      };
      setData(mockData);

    } catch (err) {
      console.error('Failed to fetch overview:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (!selectedLeague) {
    return <Alert severity="info">Please select a league to view the dashboard.</Alert>;
  }

  if (loading) {
     return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;
  }

  if (error) {
      return <Alert severity="error">{error}</Alert>;
  }

  if (!data) return null;

  // Transform API data to UI components
  const statsConfig = [
    { 
        label: 'Total Teams', 
        value: data.stats.teams.total, 
        change: data.stats.teams.change, 
        icon: Groups, 
        color: 'text-primary', 
        bg: 'bg-primary/10' 
    },
    { 
        label: 'League Revenue', 
        value: `ZK ${data.stats.financial.revenue}`, 
        change: data.stats.financial.change, 
        icon: AttachMoney, 
        color: 'text-sport-win', 
        bg: 'bg-sport-win/10' 
    },
    { 
        label: 'Active Fixtures', 
        value: data.stats.fixtures.active, 
        change: data.stats.fixtures.change, 
        icon: CalendarMonth, 
        color: 'text-sport-draw', 
        bg: 'bg-sport-draw/10' 
    },
    { 
        label: 'Avg Attendance', 
        value: data.stats.attendance.avg, 
        change: data.stats.attendance.change, 
        icon: TrendingUp, 
        color: 'text-secondary', 
        bg: 'bg-secondary/10' 
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">League Overview</h1>
          <p className="text-muted-foreground">
             Dashboard for <span className="font-semibold text-primary">{selectedLeague.name}</span>
          </p>
        </div>
        <div className="flex gap-2">
            <Button variant="outlined" size="small" className="border-border text-foreground">Download Report</Button>
            <Button variant="contained" size="small" className="bg-primary text-primary-foreground hover:bg-primary/90">Add Team</Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsConfig.map((stat, index) => {
            const Icon = stat.icon;
            return (
                <Card key={index} className="border-border shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-2 rounded-lg ${stat.bg}`}>
                                <Icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${stat.change.includes('+') ? 'bg-sport-win/10 text-sport-win' : 'bg-muted text-muted-foreground'}`}>
                                {stat.change}
                            </span>
                        </div>
                        <Typography className="text-3xl font-bold text-foreground mb-1">{stat.value}</Typography>
                        <Typography className="text-sm text-muted-foreground font-medium">{stat.label}</Typography>
                    </CardContent>
                </Card>
            );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <Card className="lg:col-span-2 border-border shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-foreground">Season Performance</h3>
                    <select className="text-sm border-border bg-background rounded-md px-2 py-1 focus:ring-ring">
                        <option>Last 6 Weeks</option>
                        <option>All Season</option>
                    </select>
                </div>
                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data.chartData}>
                            <defs>
                                <linearGradient id="colorGoals" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                                itemStyle={{ color: 'hsl(var(--popover-foreground))' }}
                            />
                            <Area type="monotone" dataKey="goals" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorGoals)" />
                            <Area type="monotone" dataKey="attendance" stroke="hsl(var(--secondary))" strokeWidth={2} fillOpacity={0} fill="transparent" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>

        {/* Recent Activity Feed */}
        <Card className="border-border shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
                    <Button size="small" className="text-xs">View All</Button>
                </div>
                <div className="space-y-6">
                    {data.recentActivity.map((activity) => (
                        <div key={activity.id} className="flex gap-4 relative group">
                            {/* Timeline Line */}
                            <div className="absolute left-[11px] top-8 bottom-[-24px] w-px bg-border group-last:hidden"></div>
                            
                            <div className="relative z-10 p-1 bg-background">
                                <div className="h-4 w-4 rounded-full border-2 border-primary bg-background"></div>
                            </div>
                            <div className="flex-1 pb-1">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-semibold text-primary">{activity.type}</span>
                                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                                </div>
                                <p className="text-sm text-foreground font-medium mb-2">{activity.msg}</p>
                                <StatusBadge status={activity.status} />
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Overview;
