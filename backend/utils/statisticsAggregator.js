const Fixture = require('../models/Fixture');
const Team = require('../models/Team');
const Standing = require('../models/Standing');

/**
 * Get player statistics for a season
 */
exports.getPlayerStatistics = async (playerId, seasonId) => {
  try {
    // Get all fixtures where player participated
    const fixtures = await Fixture.find({
      season: seasonId,
      status: 'completed',
      'events.player': playerId
    });

    const stats = {
      appearances: 0,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
      minutesPlayed: 0,
      goalsPerMatch: 0,
      cleanSheets: 0
    };

    const matchesPlayed = new Set();

    fixtures.forEach(fixture => {
      let playedInMatch = false;

      fixture.events.forEach(event => {
        if (event.player.toString() === playerId.toString()) {
          playedInMatch = true;

          switch (event.type) {
            case 'goal':
            case 'penalty_goal':
              stats.goals += 1;
              break;
            case 'yellow_card':
              stats.yellowCards += 1;
              break;
            case 'red_card':
              stats.redCards += 1;
              break;
          }
        }

        if (event.assistedBy && event.assistedBy.toString() === playerId.toString()) {
          stats.assists += 1;
        }
      });

      if (playedInMatch) {
        matchesPlayed.add(fixture._id.toString());
      }
    });

    stats.appearances = matchesPlayed.size;
    stats.goalsPerMatch = stats.appearances > 0 ? (stats.goals / stats.appearances).toFixed(2) : 0;

    return stats;
  } catch (error) {
    throw new Error(`Failed to get player statistics: ${error.message}`);
  }
};

/**
 * Get team statistics for a season
 */
exports.getTeamStatistics = async (teamId, seasonId) => {
  try {
    const fixtures = await Fixture.find({
      season: seasonId,
      status: 'completed',
      $or: [{ homeTeam: teamId }, { awayTeam: teamId }]
    });

    const stats = {
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      cleanSheets: 0,
      failedToScore: 0,
      biggestWin: null,
      biggestLoss: null,
      longestWinStreak: 0,
      longestUnbeatenStreak: 0,
      averageGoalsScored: 0,
      averageGoalsConceded: 0
    };

    let currentWinStreak = 0;
    let currentUnbeatenStreak = 0;
    let maxWinStreak = 0;
    let maxUnbeatenStreak = 0;
    let biggestWinMargin = 0;
    let biggestLossMargin = 0;

    fixtures.forEach(fixture => {
      const isHome = fixture.homeTeam.toString() === teamId.toString();
      const goalsFor = isHome ? fixture.result.homeScore : fixture.result.awayScore;
      const goalsAgainst = isHome ? fixture.result.awayScore : fixture.result.homeScore;

      stats.played += 1;
      stats.goalsFor += goalsFor;
      stats.goalsAgainst += goalsAgainst;

      if (goalsAgainst === 0) stats.cleanSheets += 1;
      if (goalsFor === 0) stats.failedToScore += 1;

      const margin = goalsFor - goalsAgainst;

      if (goalsFor > goalsAgainst) {
        stats.won += 1;
        currentWinStreak += 1;
        currentUnbeatenStreak += 1;

        if (margin > biggestWinMargin) {
          biggestWinMargin = margin;
          stats.biggestWin = { goalsFor, goalsAgainst, opponent: isHome ? fixture.awayTeam : fixture.homeTeam };
        }
      } else if (goalsFor === goalsAgainst) {
        stats.drawn += 1;
        currentWinStreak = 0;
        currentUnbeatenStreak += 1;
      } else {
        stats.lost += 1;
        currentWinStreak = 0;
        currentUnbeatenStreak = 0;

        if (Math.abs(margin) > biggestLossMargin) {
          biggestLossMargin = Math.abs(margin);
          stats.biggestLoss = { goalsFor, goalsAgainst, opponent: isHome ? fixture.awayTeam : fixture.homeTeam };
        }
      }

      maxWinStreak = Math.max(maxWinStreak, currentWinStreak);
      maxUnbeatenStreak = Math.max(maxUnbeatenStreak, currentUnbeatenStreak);
    });

    stats.goalDifference = stats.goalsFor - stats.goalsAgainst;
    stats.longestWinStreak = maxWinStreak;
    stats.longestUnbeatenStreak = maxUnbeatenStreak;
    stats.averageGoalsScored = stats.played > 0 ? (stats.goalsFor / stats.played).toFixed(2) : 0;
    stats.averageGoalsConceded = stats.played > 0 ? (stats.goalsAgainst / stats.played).toFixed(2) : 0;

    return stats;
  } catch (error) {
    throw new Error(`Failed to get team statistics: ${error.message}`);
  }
};

/**
 * Get top scorers for a division/season
 */
exports.getTopScorers = async (divisionId, seasonId, limit = 10) => {
  try {
    const fixtures = await Fixture.find({
      division: divisionId,
      season: seasonId,
      status: 'completed'
    }).populate('events.player', 'firstName lastName');

    const scorers = new Map();

    fixtures.forEach(fixture => {
      fixture.events.forEach(event => {
        if (['goal', 'penalty_goal'].includes(event.type) && event.player) {
          const playerId = event.player._id.toString();
          
          if (!scorers.has(playerId)) {
            scorers.set(playerId, {
              player: event.player,
              goals: 0,
              penalties: 0,
              team: event.team
            });
          }

          const scorer = scorers.get(playerId);
          scorer.goals += 1;
          if (event.type === 'penalty_goal') scorer.penalties += 1;
        }
      });
    });

    const topScorers = Array.from(scorers.values())
      .sort((a, b) => b.goals - a.goals)
      .slice(0, limit);

    return topScorers;
  } catch (error) {
    throw new Error(`Failed to get top scorers: ${error.message}`);
  }
};

/**
 * Get top assists for a division/season
 */
exports.getTopAssists = async (divisionId, seasonId, limit = 10) => {
  try {
    const fixtures = await Fixture.find({
      division: divisionId,
      season: seasonId,
      status: 'completed'
    }).populate('events.assistedBy', 'firstName lastName');

    const assisters = new Map();

    fixtures.forEach(fixture => {
      fixture.events.forEach(event => {
        if (event.assistedBy) {
          const playerId = event.assistedBy._id.toString();
          
          if (!assisters.has(playerId)) {
            assisters.set(playerId, {
              player: event.assistedBy,
              assists: 0,
              team: event.team
            });
          }

          assisters.get(playerId).assists += 1;
        }
      });
    });

    const topAssisters = Array.from(assisters.values())
      .sort((a, b) => b.assists - a.assists)
      .slice(0, limit);

    return topAssisters;
  } catch (error) {
    throw new Error(`Failed to get top assists: ${error.message}`);
  }
};

/**
 * Get disciplinary records
 */
exports.getDisciplinaryRecords = async (divisionId, seasonId) => {
  try {
    const fixtures = await Fixture.find({
      division: divisionId,
      season: seasonId,
      status: 'completed'
    }).populate('events.player', 'firstName lastName');

    const records = new Map();

    fixtures.forEach(fixture => {
      fixture.events.forEach(event => {
        if (['yellow_card', 'red_card'].includes(event.type) && event.player) {
          const playerId = event.player._id.toString();
          
          if (!records.has(playerId)) {
            records.set(playerId, {
              player: event.player,
              yellowCards: 0,
              redCards: 0,
              team: event.team
            });
          }

          const record = records.get(playerId);
          if (event.type === 'yellow_card') record.yellowCards += 1;
          if (event.type === 'red_card') record.redCards += 1;
        }
      });
    });

    return Array.from(records.values())
      .sort((a, b) => (b.yellowCards + b.redCards * 2) - (a.yellowCards + a.redCards * 2));
  } catch (error) {
    throw new Error(`Failed to get disciplinary records: ${error.message}`);
  }
};

/**
 * Get match statistics summary
 */
exports.getMatchStatisticsSummary = async (fixtureId) => {
  try {
    const fixture = await Fixture.findById(fixtureId)
      .populate('homeTeam', 'name shortName logo')
      .populate('awayTeam', 'name shortName logo');

    if (!fixture) {
      throw new Error('Fixture not found');
    }

    const summary = {
      teams: {
        home: fixture.homeTeam,
        away: fixture.awayTeam
      },
      result: fixture.result,
      statistics: fixture.statistics,
      events: {
        goals: fixture.events.filter(e => ['goal', 'penalty_goal'].includes(e.type)),
        cards: fixture.events.filter(e => ['yellow_card', 'red_card'].includes(e.type)),
        substitutions: fixture.events.filter(e => e.type === 'substitution')
      },
      attendance: fixture.attendance,
      isVerified: fixture.isVerified
    };

    return summary;
  } catch (error) {
    throw new Error(`Failed to get match summary: ${error.message}`);
  }
};
