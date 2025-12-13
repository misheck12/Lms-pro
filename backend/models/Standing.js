const mongoose = require('mongoose');

const standingSchema = new mongoose.Schema({
  league: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League',
    required: true
  },
  season: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season',
    required: true
  },
  division: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division',
    required: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  // Match statistics
  played: {
    type: Number,
    default: 0
  },
  won: {
    type: Number,
    default: 0
  },
  drawn: {
    type: Number,
    default: 0
  },
  lost: {
    type: Number,
    default: 0
  },
  goalsFor: {
    type: Number,
    default: 0
  },
  goalsAgainst: {
    type: Number,
    default: 0
  },
  goalDifference: {
    type: Number,
    default: 0
  },
  points: {
    type: Number,
    default: 0
  },
  // Home/Away breakdown
  home: {
    played: { type: Number, default: 0 },
    won: { type: Number, default: 0 },
    drawn: { type: Number, default: 0 },
    lost: { type: Number, default: 0 },
    goalsFor: { type: Number, default: 0 },
    goalsAgainst: { type: Number, default: 0 }
  },
  away: {
    played: { type: Number, default: 0 },
    won: { type: Number, default: 0 },
    drawn: { type: Number, default: 0 },
    lost: { type: Number, default: 0 },
    goalsFor: { type: Number, default: 0 },
    goalsAgainst: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Form (last 5 matches)
standingSchema.add({
  form: [{
    type: String,
    enum: ['W', 'D', 'L']
  }],
  // Streak tracking
  currentStreak: {
    type: {
      type: String,
      enum: ['W', 'D', 'L']
    },
    count: {
      type: Number,
      default: 0
    }
  },
  // Additional stats
  cleanSheets: {
    type: Number,
    default: 0
  },
  failedToScore: {
    type: Number,
    default: 0
  },
  // Position tracking
  previousPosition: {
    type: Number
  },
  highestPosition: {
    type: Number
  },
  lowestPosition: {
    type: Number
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound unique index
standingSchema.index({ division: 1, season: 1, team: 1 }, { unique: true });
standingSchema.index({ division: 1, points: -1, goalDifference: -1 });

// Calculate goal difference before saving
standingSchema.pre('save', function(next) {
  this.goalDifference = this.goalsFor - this.goalsAgainst;
  next();
});

// Method to update standings from fixture result
standingSchema.methods.updateFromFixture = function(fixture, pointsConfig) {
  const isHome = this.team.toString() === fixture.homeTeam.toString();
  const goalsFor = isHome ? fixture.result.homeScore : fixture.result.awayScore;
  const goalsAgainst = isHome ? fixture.result.awayScore : fixture.result.homeScore;
  
  this.played += 1;
  this.goalsFor += goalsFor;
  this.goalsAgainst += goalsAgainst;
  
  // Update home/away stats
  const venue = isHome ? this.home : this.away;
  venue.played += 1;
  venue.goalsFor += goalsFor;
  venue.goalsAgainst += goalsAgainst;
  
  // Determine result
  let result;
  if (goalsFor > goalsAgainst) {
    this.won += 1;
    venue.won += 1;
    this.points += pointsConfig.win;
    result = 'W';
  } else if (goalsFor === goalsAgainst) {
    this.drawn += 1;
    venue.drawn += 1;
    this.points += pointsConfig.draw;
    result = 'D';
  } else {
    this.lost += 1;
    venue.lost += 1;
    this.points += pointsConfig.loss;
    result = 'L';
  }
  
  // Update form (keep last 5)
  this.form.push(result);
  if (this.form.length > 5) {
    this.form.shift();
  }
  
  // Update streak
  if (this.currentStreak.type === result) {
    this.currentStreak.count += 1;
  } else {
    this.currentStreak.type = result;
    this.currentStreak.count = 1;
  }
  
  // Track clean sheets
  if (goalsAgainst === 0) {
    this.cleanSheets += 1;
  }
  
  // Track failed to score
  if (goalsFor === 0) {
    this.failedToScore += 1;
  }
  
  this.goalDifference = this.goalsFor - this.goalsAgainst;
};

module.exports = mongoose.model('Standing', standingSchema);
