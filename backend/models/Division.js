const mongoose = require('mongoose');

const divisionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a division name'],
    trim: true
  },
  season: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season',
    required: true
  },
  league: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League',
    required: true
  },
  level: {
    type: String,
    enum: ['premier', 'first', 'second', 'third', 'youth', 'amateur', 'other'],
    default: 'premier'
  },
  description: {
    type: String,
    maxlength: 500
  },
  maxTeams: {
    type: Number,
    default: 20
  },
  teams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // NEW FIELDS for zone support
  hasZones: {
    type: Boolean,
    default: false
  },
  zoneCount: {
    type: Number,
    default: 0,
    min: 0
  },
  province: {
    type: String,
    enum: ['Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western', null],
    index: true
  },
  tier: {
    type: Number,
    min: 1,
    max: 5,
    index: true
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
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for standings
divisionSchema.virtual('standings', {
  ref: 'Standing',
  localField: '_id',
  foreignField: 'division',
  justOne: false
});

// Virtual for zones
divisionSchema.virtual('zones', {
  ref: 'Zone',
  localField: '_id',
  foreignField: 'division',
  justOne: false
});

// Compound index
divisionSchema.index({ season: 1, name: 1 }, { unique: true });
divisionSchema.index({ league: 1, season: 1 });

// Validate max teams
divisionSchema.pre('save', function(next) {
  if (this.teams.length > this.maxTeams) {
    next(new Error(`Division cannot have more than ${this.maxTeams} teams`));
  }
  next();
});

module.exports = mongoose.model('Division', divisionSchema);
