const mongoose = require('mongoose');

const standingHistorySchema = new mongoose.Schema({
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
  snapshotDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  matchweek: {
    type: Number,
    required: true
  },
  standings: [{
    position: Number,
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team'
    },
    played: Number,
    won: Number,
    drawn: Number,
    lost: Number,
    goalsFor: Number,
    goalsAgainst: Number,
    goalDifference: Number,
    points: Number,
    form: [String],
    positionChange: Number
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
standingHistorySchema.index({ division: 1, season: 1, matchweek: 1 });
standingHistorySchema.index({ division: 1, season: 1, snapshotDate: -1 });

// Method to create snapshot from current standings
standingHistorySchema.statics.createSnapshot = async function(divisionId, seasonId, matchweek) {
  const Standing = require('./Standing');
  const { getStandingsTable } = require('../utils/standingCalculator');
  
  const standings = await getStandingsTable(divisionId, seasonId);
  
  // Get division and league info
  const firstStanding = await Standing.findOne({ division: divisionId, season: seasonId });
  if (!firstStanding) {
    throw new Error('No standings found for this division');
  }

  const snapshot = await this.create({
    league: firstStanding.league,
    season: seasonId,
    division: divisionId,
    matchweek,
    snapshotDate: new Date(),
    standings: standings.map(s => ({
      position: s.position,
      team: s.team._id,
      played: s.played,
      won: s.won,
      drawn: s.drawn,
      lost: s.lost,
      goalsFor: s.goalsFor,
      goalsAgainst: s.goalsAgainst,
      goalDifference: s.goalDifference,
      points: s.points,
      form: s.form,
      positionChange: s.positionChange
    }))
  });

  return snapshot;
};

// Method to get position changes over time
standingHistorySchema.statics.getPositionTrend = async function(teamId, divisionId, seasonId) {
  const snapshots = await this.find({
    division: divisionId,
    season: seasonId
  }).sort({ matchweek: 1 });

  return snapshots.map(snapshot => {
    const teamStanding = snapshot.standings.find(s => s.team.toString() === teamId.toString());
    return {
      matchweek: snapshot.matchweek,
      date: snapshot.snapshotDate,
      position: teamStanding ? teamStanding.position : null,
      points: teamStanding ? teamStanding.points : null,
      played: teamStanding ? teamStanding.played : null
    };
  });
};

module.exports = mongoose.model('StandingHistory', standingHistorySchema);
