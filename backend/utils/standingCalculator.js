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
 * Get standings table for a division with tie-breaker rules
 */
exports.getStandingsTable = async (divisionId, seasonId) => {
  try {
    const standings = await Standing.find({
      division: divisionId,
      season: seasonId
    })
    .populate('team', 'name shortName logo')
    .lean();

    // Apply tie-breaker rules
    const sortedStandings = await applyTieBreakers(standings, divisionId, seasonId);

    return sortedStandings.map((standing, index) => ({
      position: index + 1,
      previousPosition: standing.previousPosition || index + 1,
      positionChange: (standing.previousPosition || index + 1) - (index + 1),
      ...standing
    }));
  } catch (error) {
    throw new Error(`Failed to get standings table: ${error.message}`);
  }
};

/**
 * Apply tie-breaker rules according to football standards
 * 1. Points
 * 2. Goal difference
 * 3. Goals scored
 * 4. Head-to-head points
 * 5. Head-to-head goal difference
 * 6. Head-to-head goals scored
 * 7. Away goals in head-to-head
 * 8. Total away goals
 * 9. Wins
 * 10. Alphabetical order (fair play points could be added)
 */
const applyTieBreakers = async (standings, divisionId, seasonId) => {
  // First sort by basic criteria
  standings.sort((a, b) => {
    // 1. Points
    if (b.points !== a.points) return b.points - a.points;
    
    // 2. Goal difference
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    
    // 3. Goals scored
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    
    return 0;
  });

  // Group teams with same points, GD, and GF for head-to-head
  const groups = [];
  let currentGroup = [standings[0]];
  
  for (let i = 1; i < standings.length; i++) {
    const prev = standings[i - 1];
    const curr = standings[i];
    
    if (prev.points === curr.points && 
        prev.goalDifference === curr.goalDifference && 
        prev.goalsFor === curr.goalsFor) {
      currentGroup.push(curr);
    } else {
      if (currentGroup.length > 1) {
        groups.push(currentGroup);
      }
      currentGroup = [curr];
    }
  }
  
  if (currentGroup.length > 1) {
    groups.push(currentGroup);
  }

  // Apply head-to-head for tied groups
  for (const group of groups) {
    if (group.length > 1) {
      const teamIds = group.map(s => s.team._id.toString());
      const h2hResults = await getHeadToHeadResults(teamIds, divisionId, seasonId);
      
      group.sort((a, b) => {
        const aId = a.team._id.toString();
        const bId = b.team._id.toString();
        const aH2H = h2hResults[aId] || {};
        const bH2H = h2hResults[bId] || {};
        
        // 4. Head-to-head points
        if ((bH2H.points || 0) !== (aH2H.points || 0)) {
          return (bH2H.points || 0) - (aH2H.points || 0);
        }
        
        // 5. Head-to-head goal difference
        if ((bH2H.goalDifference || 0) !== (aH2H.goalDifference || 0)) {
          return (bH2H.goalDifference || 0) - (aH2H.goalDifference || 0);
        }
        
        // 6. Head-to-head goals scored
        if ((bH2H.goalsFor || 0) !== (aH2H.goalsFor || 0)) {
          return (bH2H.goalsFor || 0) - (aH2H.goalsFor || 0);
        }
        
        // 7. Away goals in head-to-head
        if ((bH2H.awayGoals || 0) !== (aH2H.awayGoals || 0)) {
          return (bH2H.awayGoals || 0) - (aH2H.awayGoals || 0);
        }
        
        // 8. Total away goals
        if (b.away.goalsFor !== a.away.goalsFor) {
          return b.away.goalsFor - a.away.goalsFor;
        }
        
        // 9. Total wins
        if (b.won !== a.won) return b.won - a.won;
        
        // 10. Alphabetical order
        return a.team.name.localeCompare(b.team.name);
      });
    }
  }

  // Reconstruct sorted array
  const result = [];
  let groupIndex = 0;
  
  for (let i = 0; i < standings.length; i++) {
    const standing = standings[i];
    const group = groups[groupIndex];
    
    if (group && group.some(s => s._id.toString() === standing._id.toString())) {
      if (!result.some(s => s._id.toString() === standing._id.toString())) {
        result.push(...group);
        groupIndex++;
      }
    } else if (!result.some(s => s._id.toString() === standing._id.toString())) {
      result.push(standing);
    }
  }

  return result.length > 0 ? result : standings;
};

/**
 * Get head-to-head results between teams
 */
const getHeadToHeadResults = async (teamIds, divisionId, seasonId) => {
  const fixtures = await Fixture.find({
    division: divisionId,
    season: seasonId,
    status: 'completed',
    homeTeam: { $in: teamIds },
    awayTeam: { $in: teamIds }
  });

  const results = {};
  
  teamIds.forEach(teamId => {
    results[teamId] = {
      points: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      awayGoals: 0
    };
  });

  fixtures.forEach(fixture => {
    const homeId = fixture.homeTeam.toString();
    const awayId = fixture.awayTeam.toString();
    const homeScore = fixture.result.homeScore;
    const awayScore = fixture.result.awayScore;

    if (teamIds.includes(homeId)) {
      results[homeId].goalsFor += homeScore;
      results[homeId].goalsAgainst += awayScore;
      
      if (homeScore > awayScore) {
        results[homeId].points += 3;
      } else if (homeScore === awayScore) {
        results[homeId].points += 1;
      }
    }

    if (teamIds.includes(awayId)) {
      results[awayId].goalsFor += awayScore;
      results[awayId].goalsAgainst += homeScore;
      results[awayId].awayGoals += awayScore;
      
      if (awayScore > homeScore) {
        results[awayId].points += 3;
      } else if (awayScore === homeScore) {
        results[awayId].points += 1;
      }
    }
  });

  Object.keys(results).forEach(teamId => {
    results[teamId].goalDifference = results[teamId].goalsFor - results[teamId].goalsAgainst;
  });

  return results;
};
