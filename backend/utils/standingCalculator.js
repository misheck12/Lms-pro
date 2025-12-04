const Standing = require('../models/Standing');
const Fixture = require('../models/Fixture');
const League = require('../models/League');

/**
 * Recalculate standings for a division
 */
exports.recalculateStandings = async (divisionId, seasonId) => {
  try {
    // Get all completed fixtures for this division
    const fixtures = await Fixture.find({
      division: divisionId,
      season: seasonId,
      status: 'completed'
    }).populate('homeTeam awayTeam');

    // Get league settings for points
    const fixture = fixtures[0];
    if (!fixture) return;

    const league = await League.findById(fixture.league);
    const pointsConfig = {
      win: league.settings.pointsForWin,
      draw: league.settings.pointsForDraw,
      loss: league.settings.pointsForLoss
    };

    // Get all standings for this division
    const standings = await Standing.find({
      division: divisionId,
      season: seasonId
    });

    // Reset all standings
    for (const standing of standings) {
      standing.played = 0;
      standing.won = 0;
      standing.drawn = 0;
      standing.lost = 0;
      standing.goalsFor = 0;
      standing.goalsAgainst = 0;
      standing.goalDifference = 0;
      standing.points = 0;
      standing.home = { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0 };
      standing.away = { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0 };
      standing.form = [];
      standing.cleanSheets = 0;
      standing.failedToScore = 0;
    }

    // Process each fixture
    for (const fixture of fixtures) {
      const homeStanding = standings.find(s => 
        s.team.toString() === fixture.homeTeam._id.toString()
      );
      const awayStanding = standings.find(s => 
        s.team.toString() === fixture.awayTeam._id.toString()
      );

      if (homeStanding) {
        homeStanding.updateFromFixture(fixture, pointsConfig);
      }
      if (awayStanding) {
        awayStanding.updateFromFixture(fixture, pointsConfig);
      }
    }

    // Save all standings
    await Promise.all(standings.map(s => s.save()));

    return standings.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });
  } catch (error) {
    throw new Error(`Failed to recalculate standings: ${error.message}`);
  }
};

/**
 * Update standings after a fixture result
 */
exports.updateStandingsFromFixture = async (fixtureId) => {
  try {
    const fixture = await Fixture.findById(fixtureId);
    
    if (!fixture || fixture.status !== 'completed') {
      throw new Error('Fixture not found or not completed');
    }

    const league = await League.findById(fixture.league);
    const pointsConfig = {
      win: league.settings.pointsForWin,
      draw: league.settings.pointsForDraw,
      loss: league.settings.pointsForLoss
    };

    // Get or create standings for both teams
    let homeStanding = await Standing.findOne({
      team: fixture.homeTeam,
      division: fixture.division,
      season: fixture.season
    });

    let awayStanding = await Standing.findOne({
      team: fixture.awayTeam,
      division: fixture.division,
      season: fixture.season
    });

    if (!homeStanding) {
      homeStanding = await Standing.create({
        league: fixture.league,
        season: fixture.season,
        division: fixture.division,
        team: fixture.homeTeam
      });
    }

    if (!awayStanding) {
      awayStanding = await Standing.create({
        league: fixture.league,
        season: fixture.season,
        division: fixture.division,
        team: fixture.awayTeam
      });
    }

    // Update standings
    homeStanding.updateFromFixture(fixture, pointsConfig);
    awayStanding.updateFromFixture(fixture, pointsConfig);

    await homeStanding.save();
    await awayStanding.save();

    return { homeStanding, awayStanding };
  } catch (error) {
    throw new Error(`Failed to update standings: ${error.message}`);
  }
};

/**
 * Get standings table for a division
 */
exports.getStandingsTable = async (divisionId, seasonId) => {
  try {
    const standings = await Standing.find({
      division: divisionId,
      season: seasonId
    })
    .populate('team', 'name shortName logo')
    .sort({ points: -1, goalDifference: -1, goalsFor: -1 });

    return standings.map((standing, index) => ({
      position: index + 1,
      ...standing.toObject()
    }));
  } catch (error) {
    throw new Error(`Failed to get standings table: ${error.message}`);
  }
};
