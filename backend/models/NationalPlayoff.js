const mongoose = require('mongoose');

const NationalPlayoffSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a playoff name'] // e.g., "2024/2025 National League Qualifiers"
  },
  season: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season',
    required: [true, 'Please add a season'],
    index: true
  },
  year: {
    type: Number,
    required: [true, 'Please add a year'],
    index: true
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  format: {
    type: String,
    enum: ['knockout', 'group_stage', 'league', 'hybrid'],
    default: 'group_stage' // 10 teams typically do groups then knockout
  },
  participants: [{
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true
    },
    province: {
      type: String,
      required: true,
      enum: ['Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western']
    },
    provincialPosition: {
      type: Number,
      default: 1 // Typically champions
    },
    playoffPosition: {
      type: Number, // Final position in playoff
      default: null
    },
    qualified: {
      type: Boolean,
      default: false // Top 4 get true
    }
  }],
  promotedTeams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  startDate: {
    type: Date,
    required: [true, 'Please add a start date']
  },
  endDate: {
    type: Date,
    required: [true, 'Please add an end date']
  },
  venue: {
    type: String // Central venue or multiple
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please add a creator']
  }
}, {
  timestamps: true
});

// Indexes
NationalPlayoffSchema.index({ season: 1, year: 1 }, { unique: true });
NationalPlayoffSchema.index({ status: 1 });

// Validation for exactly 10 participants
NationalPlayoffSchema.pre('save', function(next) {
  if (this.participants.length !== 10 && this.status !== 'pending') {
    next(new Error('National Playoff must have exactly 10 participants (one from each province)'));
  } else {
    next();
  }
});

module.exports = mongoose.model('NationalPlayoff', NationalPlayoffSchema);
