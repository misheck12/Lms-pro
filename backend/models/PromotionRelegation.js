const mongoose = require('mongoose');

const PromotionRelegationSchema = new mongoose.Schema({
  season: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season',
    required: [true, 'Please add a season'],
    index: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: [true, 'Please add a team'],
    index: true
  },
  movementType: {
    type: String,
    enum: ['promotion', 'relegation', 'playoff_promotion', 'playoff_relegation'],
    required: [true, 'Please add a movement type']
  },
  fromLeague: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League',
    required: [true, 'Please add a source league']
  },
  toLeague: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League',
    required: [true, 'Please add a destination league']
  },
  fromTier: {
    type: Number,
    required: [true, 'Please add a source tier'],
    min: 1,
    max: 5
  },
  toTier: {
    type: Number,
    required: [true, 'Please add a destination tier'],
    min: 1,
    max: 5
  },
  finalPosition: {
    type: Number, // Final standing position that triggered the movement
    required: [true, 'Please add a final position'],
    min: 1
  },
  isAutomatic: {
    type: Boolean,
    default: true // false if manual override
  },
  playoffResult: {
    type: String, // Details if movement was via playoff
    default: null
  },
  confirmedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please add a confirming user']
  },
  confirmedAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: 500
  }
}, {
  timestamps: true
});

// Indexes for querying by season and team
PromotionRelegationSchema.index({ season: 1, team: 1 });
PromotionRelegationSchema.index({ season: 1, movementType: 1 });
PromotionRelegationSchema.index({ fromTier: 1, toTier: 1 });

module.exports = mongoose.model('PromotionRelegation', PromotionRelegationSchema);
