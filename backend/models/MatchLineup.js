const mongoose = require('mongoose');

const lineupPlayerSchema = new mongoose.Schema({
  player: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  jerseyNumber: {
    type: Number,
    required: true
  },
  position: {
    type: String,
    required: true
  },
  isStarting: {
    type: Boolean,
    default: true
  },
  isCaptain: {
    type: Boolean,
    default: false
  },
  minutesPlayed: {
    type: Number,
    default: 0
  },
  // Performance ratings
  rating: {
    type: Number,
    min: 0,
    max: 10
  }
}, { _id: false });

const matchLineupSchema = new mongoose.Schema({
  fixture: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Fixture',
    required: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  formation: {
    type: String,
    required: true,
    enum: ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2', '3-4-3', '5-3-2', '4-5-1', '4-1-4-1', '3-4-2-1', '4-3-2-1']
  },
  startingXI: [lineupPlayerSchema],
  substitutes: [lineupPlayerSchema],
  coach: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Validate starting XI has exactly 11 players
matchLineupSchema.pre('save', function(next) {
  if (this.startingXI.length !== 11) {
    next(new Error('Starting XI must have exactly 11 players'));
  }
  
  // Validate exactly one goalkeeper in starting XI
  const goalkeepers = this.startingXI.filter(p => p.position === 'Goalkeeper');
  if (goalkeepers.length !== 1) {
    next(new Error('Starting XI must have exactly one goalkeeper'));
  }
  
  // Validate exactly one captain
  const captains = this.startingXI.filter(p => p.isCaptain);
  if (captains.length !== 1) {
    next(new Error('Starting XI must have exactly one captain'));
  }
  
  next();
});

// Index
matchLineupSchema.index({ fixture: 1, team: 1 }, { unique: true });

module.exports = mongoose.model('MatchLineup', matchLineupSchema);
