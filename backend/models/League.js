const mongoose = require('mongoose');

const leagueSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a league name'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    maxlength: 1000
  },
  sport: {
    type: String,
    default: 'football',
    immutable: true
  },
  logo: {
    type: String
  },
  country: {
    type: String,
    required: true
  },
  region: {
    type: String
  },
  // Football league settings
  settings: {
    pointsForWin: {
      type: Number,
      default: 3
    },
    pointsForDraw: {
      type: Number,
      default: 1
    },
    pointsForLoss: {
      type: Number,
      default: 0
    },
    maxTeamsPerDivision: {
      type: Number,
      default: 20
    },
    minPlayersPerTeam: {
      type: Number,
      default: 11
    },
    maxPlayersPerTeam: {
      type: Number,
      default: 25
    },
    maxSubstitutions: {
      type: Number,
      default: 5
    },
    matchDuration: {
      type: Number,
      default: 90 // minutes
    }
  },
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
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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

// Virtual for seasons
leagueSchema.virtual('seasons', {
  ref: 'Season',
  localField: '_id',
  foreignField: 'league',
  justOne: false
});

// Index for faster queries
leagueSchema.index({ name: 1, sport: 1 });
leagueSchema.index({ isActive: 1 });

module.exports = mongoose.model('League', leagueSchema);
