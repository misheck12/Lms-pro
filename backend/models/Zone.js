const mongoose = require('mongoose');

const ZoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a zone name'],
    trim: true // e.g., "Zone A", "Zone B", "Northern Zone"
  },
  code: {
    type: String,
    required: [true, 'Please add a zone code'],
    uppercase: true,
    trim: true // e.g., "ZA", "ZB", "NORTH"
  },
  division: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division',
    required: [true, 'Please add a division'],
    index: true
  },
  season: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season',
    required: [true, 'Please add a season'],
    index: true
  },
  league: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League',
    required: [true, 'Please add a league'],
    index: true
  },
  province: {
    type: String,
    required: [true, 'Please add a province'],
    enum: ['Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western'],
    index: true
  },
  region: {
    type: String, // Geographic description
    trim: true
  },
  teams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  maxTeams: {
    type: Number,
    default: 12
  },
  isActive: {
    type: Boolean,
    default: true
  },
  zoneWinner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please add a creator']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for performance
ZoneSchema.index({ division: 1, season: 1, name: 1 }, { unique: true });
ZoneSchema.index({ league: 1, season: 1, isActive: 1 });

// Validation for team capacity
ZoneSchema.pre('save', function(next) {
  if (this.teams.length > this.maxTeams) {
    next(new Error(`Zone cannot have more than ${this.maxTeams} teams`));
  } else {
    next();
  }
});

// Virtual for standings
ZoneSchema.virtual('standings', {
  ref: 'Standing',
  localField: '_id',
  foreignField: 'zone',
  justOne: false
});

module.exports = mongoose.model('Zone', ZoneSchema);
