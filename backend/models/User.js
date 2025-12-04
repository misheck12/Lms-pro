const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Role constants
const ROLES = {
  SUPERADMIN: 100,
  LEAGUE_ADMIN: 80,
  LEAGUE_MANAGER: 60,
  TEAM_MANAGER: 40,
  REFEREE: 30,
  DATA_CLERK: 20,
  VIEWER: 0
};

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false
  },
  role: {
    type: Number,
    enum: Object.values(ROLES),
    default: ROLES.VIEWER
  },
  phone: {
    type: String,
    trim: true
  },
  avatar: {
    type: String
  },
  // League associations for non-superadmin users
  leagues: [{
    league: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'League'
    },
    role: {
      type: Number,
      enum: Object.values(ROLES)
    }
  }],
  // Team associations for team managers
  teams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Check if user has permission
userSchema.methods.hasPermission = function(requiredRole, leagueId = null) {
  // Superadmin has access to everything
  if (this.role === ROLES.SUPERADMIN) return true;
  
  // Check league-specific role if leagueId provided
  if (leagueId) {
    const leagueRole = this.leagues.find(l => l.league.toString() === leagueId.toString());
    return leagueRole && leagueRole.role >= requiredRole;
  }
  
  // Check global role
  return this.role >= requiredRole;
};

// Get role name
userSchema.methods.getRoleName = function() {
  return Object.keys(ROLES).find(key => ROLES[key] === this.role);
};

module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;
