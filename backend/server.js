const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/leagues', require('./routes/leagues'));
app.use('/api/hierarchy', require('./routes/hierarchy'));
app.use('/api/seasons', require('./routes/seasons'));
app.use('/api/divisions', require('./routes/divisions'));
app.use('/api/zones', require('./routes/zones'));
app.use('/api/promotion-relegation', require('./routes/promotionRelegation'));
app.use('/api/teams', require('./routes/teams'));
app.use('/api/fixtures', require('./routes/fixtures'));
app.use('/api/standings', require('./routes/standings'));
app.use('/api/statistics', require('./routes/statistics'));
app.use('/api/referees', require('./routes/referees'));
app.use('/api/events', require('./routes/events'));
app.use('/api/roles', require('./routes/roles'));
app.use('/api/superadmin', require('./routes/superadmin'));
app.use('/api/league-admin', require('./routes/leagueAdmin'));
app.use('/api/league-manager', require('./routes/leagueManager'));
app.use('/api/team-manager', require('./routes/teamManager'));
app.use('/api/referee-dashboard', require('./routes/refereeDashboard'));
app.use('/api/data-clerk', require('./routes/dataClerk'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/workflows', require('./routes/workflows'));
app.use('/api/communication', require('./routes/communication'));
app.use('/api/issues', require('./routes/issues'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Server Error'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
