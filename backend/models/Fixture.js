const mongoose = require('mongoose');

const fixtureSchema = new mongoose.Schema({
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
  matchNumber: {
    type: Number,
    required: true
  },
  round: {
    type: Number,
    default: 1
  },
  homeTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  awayTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  venue: {
    name: String,
    address: String,
    city: String
  },
  status: {
    type: String,
    enum: ['scheduled', 'postponed', 'live', 'completed', 'cancelled', 'abandoned'],
    default: 'scheduled'
  },
  // Match officials
  referee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assistantReferees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  fourthOfficial: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Match result
  result: {
    homeScore: {
      type: Number,
      default: 0
    },
    awayScore: {
      type: Number,
      default: 0
    },
    halfTimeHomeScore: {
      type: Number,
      default: 0
    },
    halfTimeAwayScore: {
      type: Number,
      default: 0
    },
    winner: {
      type: String,
      enum: ['home', 'away', 'draw', null],
      default: null
    },
    // Penalty shootout (if applicable)
    penalties: {
      homeScore: Number,
      awayScore: Number
    }
  },
  // Football match events
  events: [{
    type: {
      type: String,
      enum: ['goal', 'own_goal', 'penalty_goal', 'penalty_miss', 'yellow_card', 'red_card', 'substitution', 'injury', 'var_decision'],
      required: true
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true
    },
    player: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    minute: {
      type: Number,
      required: true,
      min: 0,
      max: 120 // Including extra time
    },
    addedTime: {
      type: Number,
      default: 0
    },
    additionalInfo: String,
    // For substitutions
    playerOut: {
      type: mongoose.Schema.Types.ObjectId
    },
    // For assists
    assistedBy: {
      type: mongoose.Schema.Types.ObjectId
    }
  }],
  // Football match statistics
  statistics: {
    homeTeam: {
      possession: { type: Number, min: 0, max: 100 },
      shots: { type: Number, default: 0 },
      shotsOnTarget: { type: Number, default: 0 },
      corners: { type: Number, default: 0 },
      fouls: { type: Number, default: 0 },
      offsides: { type: Number, default: 0 },
      yellowCards: { type: Number, default: 0 },
      redCards: { type: Number, default: 0 },
      passes: { type: Number, default: 0 },
      passAccuracy: { type: Number, min: 0, max: 100 },
      tackles: { type: Number, default: 0 },
      saves: { type: Number, default: 0 }
    },
    awayTeam: {
      possession: { type: Number, min: 0, max: 100 },
      shots: { type: Number, default: 0 },
      shotsOnTarget: { type: Number, default: 0 },
      corners: { type: Number, default: 0 },
      fouls: { type: Number, default: 0 },
      offsides: { type: Number, default: 0 },
      yellowCards: { type: Number, default: 0 },
      redCards: { type: Number, default: 0 },
      passes: { type: Number, default: 0 },
      passAccuracy: { type: Number, min: 0, max: 100 },
      tackles: { type: Number, default: 0 },
      saves: { type: Number, default: 0 }
    }
  },
  // Match notes
  notes: {
    type: String,
    maxlength: 2000
  },
  attendance: {
    type: Number,
    min: 0
  },
  weather: {
    condition: String,
    temperature: Number
  },
  // Data entry tracking
  dataEnteredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  dataEnteredAt: {
    type: Date
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: {
    type: Date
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
  timestamps: true
});

// Indexes for efficient queries
fixtureSchema.index({ league: 1, season: 1, division: 1 });
fixtureSchema.index({ homeTeam: 1, awayTeam: 1, scheduledDate: 1 });
fixtureSchema.index({ status: 1, scheduledDate: 1 });
fixtureSchema.index({ matchNumber: 1 });

// Validate teams are different
fixtureSchema.pre('save', function(next) {
  if (this.homeTeam.toString() === this.awayTeam.toString()) {
    next(new Error('Home team and away team must be different'));
  }
  next();
});

// Method to determine winner
fixtureSchema.methods.determineWinner = function() {
  if (this.status !== 'completed') return null;
  
  const { homeScore, awayScore } = this.result;
  if (homeScore > awayScore) {
    this.result.winner = 'home';
  } else if (awayScore > homeScore) {
    this.result.winner = 'away';
  } else {
    this.result.winner = 'draw';
  }
  return this.result.winner;
};

// Method to add match event
fixtureSchema.methods.addEvent = function(eventData) {
  this.events.push(eventData);
  
  // Update score if goal
  if (['goal', 'penalty'].includes(eventData.type)) {
    if (eventData.team.toString() === this.homeTeam.toString()) {
      this.result.homeScore += 1;
    } else {
      this.result.awayScore += 1;
    }
  }
  
  // Handle own goal
  if (eventData.type === 'own_goal') {
    if (eventData.team.toString() === this.homeTeam.toString()) {
      this.result.awayScore += 1;
    } else {
      this.result.homeScore += 1;
    }
  }
};

// Method to get match summary
fixtureSchema.methods.getMatchSummary = function() {
  return {
    fixture: this._id,
    homeTeam: this.homeTeam,
    awayTeam: this.awayTeam,
    score: `${this.result.homeScore} - ${this.result.awayScore}`,
    winner: this.result.winner,
    goalScorers: this.events.filter(e => ['goal', 'penalty_goal'].includes(e.type)),
    cards: this.events.filter(e => ['yellow_card', 'red_card'].includes(e.type)),
    attendance: this.attendance,
    date: this.scheduledDate
  };
};

module.exports = mongoose.model('Fixture', fixtureSchema);
