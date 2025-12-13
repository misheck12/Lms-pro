const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  jerseyNumber: {
    type: Number,
    min: 0,
    max: 999
  },
  position: {
    type: String,
    enum: ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'],
    required: true
  },
  detailedPosition: {
    type: String,
    enum: ['GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'SW', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST', 'CF', 'LF', 'RF']
  },
  dateOfBirth: {
    type: Date
  },
  nationality: {
    type: String
  },
  photo: {
    type: String
  },
  status: {
    type: String,
    enum: ['active', 'injured', 'suspended', 'inactive'],
    default: 'active'
  },
  joinedDate: {
    type: Date,
    default: Date.now
  },
  // Football player statistics
  stats: {
    appearances: { type: Number, default: 0 },
    goals: { type: Number, default: 0 },
    assists: { type: Number, default: 0 },
    yellowCards: { type: Number, default: 0 },
    redCards: { type: Number, default: 0 },
    cleanSheets: { type: Number, default: 0 }, // For goalkeepers
    minutesPlayed: { type: Number, default: 0 }
  }
}, { _id: true });

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a team name'],
    trim: true
  },
  shortName: {
    type: String,
    trim: true,
    maxlength: 10
  },
  league: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League',
    required: true
  },
  division: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division'
  },
  season: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season'
  },
  logo: {
    type: String
  },
  colors: {
    primary: String,
    secondary: String
  },
  homeVenue: {
    name: String,
    address: String,
    capacity: Number
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coaches: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['head_coach', 'assistant_coach', 'goalkeeper_coach', 'fitness_coach', 'technical_director'],
      default: 'assistant_coach'
    },
    name: String,
    phone: String
  }],
  // Roster management
  players: [playerSchema],
  maxPlayers: {
    type: Number,
    default: 25
  },
  // Training schedule
  trainingSchedule: [{
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    },
    startTime: String,
    endTime: String,
    location: String,
    type: {
      type: String,
      enum: ['training', 'match', 'recovery', 'tactical', 'fitness'],
      default: 'training'
    },
    notes: String
  }],
  // Contact information
  contactEmail: {
    type: String
  },
  contactPhone: {
    type: String
  },
  website: {
    type: String
  },
  description: {
    type: String,
    maxlength: 1000
  },
  foundedYear: {
    type: Number
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // NEW FIELDS for tier tracking
  currentTier: {
    type: Number,
    default: 5,
    min: 1,
    max: 5,
    index: true
  },
  homeProvince: {
    type: String,
    enum: ['Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western'],
    index: true
  },
  homeDistrict: {
    type: String
  },
  tierHistory: [{
    season: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Season' 
    },
    tier: {
      type: Number,
      min: 1,
      max: 5
    },
    league: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'League' 
    },
    finalPosition: Number,
    movement: {
      type: String,
      enum: ['promoted', 'relegated', 'stayed']
    }
  }],
  highestTierReached: {
    type: Number,
    default: 5,
    min: 1,
    max: 5
  },
  cafQualifications: [{
    season: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Season' 
    },
    competition: {
      type: String,
      enum: ['Champions League', 'Confederation Cup']
    },
    position: Number
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
teamSchema.index({ league: 1, name: 1 });
teamSchema.index({ division: 1, season: 1 });
teamSchema.index({ 'players.jerseyNumber': 1 });

// Validate unique jersey numbers within team
teamSchema.pre('save', function(next) {
  const jerseyNumbers = this.players
    .filter(p => p.jerseyNumber)
    .map(p => p.jerseyNumber);
  
  const uniqueNumbers = new Set(jerseyNumbers);
  if (jerseyNumbers.length !== uniqueNumbers.size) {
    next(new Error('Jersey numbers must be unique within a team'));
  }
  
  if (this.players.length > this.maxPlayers) {
    next(new Error(`Team cannot have more than ${this.maxPlayers} players`));
  }
  
  next();
});

// Method to get active players
teamSchema.methods.getActivePlayers = function() {
  return this.players.filter(p => p.status === 'active');
};

module.exports = mongoose.model('Team', teamSchema);
