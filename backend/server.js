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
app.use(express.urlendoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/leagues', require('./routes/leagues'));
app.use('/api/seasons', require('./routes/seasons'));
app.use('/api/divisions', require('./routes/divisions'));
app.use('/api/teams', require('./routes/teams'));
app.use('/api/fixtures', require('./routes/fixtures'));
app.use('/api/standings', require('./routes/standings'));
app.use('/api/referees', require('./routes/referees'));
app.use('/api/events', require('./routes/events'));
app.use('/api/roles', require('./routes/roles'));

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
