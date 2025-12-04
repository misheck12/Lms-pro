const Fixture = require('../models/Fixture');
const Team = require('../models/Team');

/**
 * Generate round-robin fixtures for a division
 * Each team plays every other team twice (home and away)
 */
exports.generateRoundRobinFixtures = async (divisionId, seasonId, leagueId, teams, startDate) => {
  if (teams.length < 2) {
    throw new Error('Need at least 2 teams to generate fixtures');
  }

  const fixtures = [];
  const numTeams = teams.length;
  const isOdd = numTeams % 2 !== 0;
  
  // Add dummy team if odd number of teams
  const teamList = [...teams];
  if (isOdd) {
    teamList.push(null); // Bye week
  }

  const totalRounds = teamList.length - 1;
  const matchesPerRound = teamList.length / 2;

  let matchNumber = 1;
  let currentDate = new Date(startDate);

  // Generate fixtures for each round (home and away)
  for (let phase = 0; phase < 2; phase++) {
    for (let round = 0; round < totalRounds; round++) {
      const roundFixtures = [];

      for (let match = 0; match < matchesPerRound; match++) {
        const home = (round + match) % (teamList.length - 1);
        const away = (teamList.length - 1 - match + round) % (teamList.length - 1);

        // Last team stays in place
        const homeTeam = match === 0 ? teamList[teamList.length - 1] : teamList[home];
        const awayTeam = teamList[away];

        // Skip if either team is null (bye week)
        if (!homeTeam || !awayTeam) continue;

        // Swap home/away for second phase
        const fixture = {
          league: leagueId,
          season: seasonId,
          division: divisionId,
          matchNumber: matchNumber++,
          round: phase * totalRounds + round + 1,
          homeTeam: phase === 0 ? homeTeam : awayTeam,
          awayTeam: phase === 0 ? awayTeam : homeTeam,
          scheduledDate: new Date(currentDate),
          status: 'scheduled'
        };

        roundFixtures.push(fixture);
      }

      fixtures.push(...roundFixtures);
      
      // Move to next week (7 days)
      currentDate.setDate(currentDate.getDate() + 7);
    }
  }

  return fixtures;
};

/**
 * Generate single round-robin fixtures (each team plays once)
 */
exports.generateSingleRoundRobin = async (divisionId, seasonId, leagueId, teams, startDate) => {
  if (teams.length < 2) {
    throw new Error('Need at least 2 teams to generate fixtures');
  }

  const fixtures = [];
  const numTeams = teams.length;
  const isOdd = numTeams % 2 !== 0;
  
  const teamList = [...teams];
  if (isOdd) {
    teamList.push(null);
  }

  const totalRounds = teamList.length - 1;
  const matchesPerRound = teamList.length / 2;

  let matchNumber = 1;
  let currentDate = new Date(startDate);

  for (let round = 0; round < totalRounds; round++) {
    for (let match = 0; match < matchesPerRound; match++) {
      const home = (round + match) % (teamList.length - 1);
      const away = (teamList.length - 1 - match + round) % (teamList.length - 1);

      const homeTeam = match === 0 ? teamList[teamList.length - 1] : teamList[home];
      const awayTeam = teamList[away];

      if (!homeTeam || !awayTeam) continue;

      fixtures.push({
        league: leagueId,
        season: seasonId,
        division: divisionId,
        matchNumber: matchNumber++,
        round: round + 1,
        homeTeam,
        awayTeam,
        scheduledDate: new Date(currentDate),
        status: 'scheduled'
      });
    }

    currentDate.setDate(currentDate.getDate() + 7);
  }

  return fixtures;
};

/**
 * Generate knockout tournament fixtures
 */
exports.generateKnockoutFixtures = async (divisionId, seasonId, leagueId, teams, startDate) => {
  const numTeams = teams.length;
  
  // Find next power of 2
  const rounds = Math.ceil(Math.log2(numTeams));
  const totalSlots = Math.pow(2, rounds);
  
  const fixtures = [];
  let matchNumber = 1;
  let currentDate = new Date(startDate);

  // First round
  const firstRoundMatches = Math.floor(numTeams / 2);
  
  for (let i = 0; i < firstRoundMatches; i++) {
    fixtures.push({
      league: leagueId,
      season: seasonId,
      division: divisionId,
      matchNumber: matchNumber++,
      round: 1,
      homeTeam: teams[i * 2],
      awayTeam: teams[i * 2 + 1],
      scheduledDate: new Date(currentDate),
      status: 'scheduled'
    });
  }

  return fixtures;
};

/**
 * Assign venues to fixtures based on home team
 */
exports.assignVenues = async (fixtures) => {
  for (const fixture of fixtures) {
    const homeTeam = await Team.findById(fixture.homeTeam);
    if (homeTeam && homeTeam.homeVenue) {
      fixture.venue = homeTeam.homeVenue;
    }
  }
  return fixtures;
};

/**
 * Distribute fixtures evenly across available dates
 */
exports.distributeFixtures = (fixtures, startDate, endDate, matchesPerWeek = 10) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));
  const totalWeeks = Math.floor(totalDays / 7);
  
  const fixturesPerWeek = Math.ceil(fixtures.length / totalWeeks);
  
  let currentDate = new Date(start);
  let fixtureIndex = 0;

  while (fixtureIndex < fixtures.length) {
    const weekFixtures = fixtures.slice(fixtureIndex, fixtureIndex + fixturesPerWeek);
    
    // Distribute across weekend (Saturday and Sunday)
    weekFixtures.forEach((fixture, idx) => {
      const matchDate = new Date(currentDate);
      
      // Saturday matches
      if (idx < Math.ceil(weekFixtures.length / 2)) {
        matchDate.setDate(matchDate.getDate() + 6); // Saturday
        matchDate.setHours(15, 0, 0, 0); // 3 PM
      } else {
        // Sunday matches
        matchDate.setDate(matchDate.getDate() + 7); // Sunday
        matchDate.setHours(14, 0, 0, 0); // 2 PM
      }
      
      fixture.scheduledDate = matchDate;
    });

    fixtureIndex += fixturesPerWeek;
    currentDate.setDate(currentDate.getDate() + 7); // Next week
  }

  return fixtures;
};

/**
 * Check for fixture conflicts (same team playing twice on same day)
 */
exports.checkConflicts = (fixtures) => {
  const conflicts = [];
  const dateTeamMap = new Map();

  fixtures.forEach((fixture, index) => {
    const dateKey = fixture.scheduledDate.toDateString();
    
    if (!dateTeamMap.has(dateKey)) {
      dateTeamMap.set(dateKey, new Set());
    }

    const teamsOnDate = dateTeamMap.get(dateKey);
    
    if (teamsOnDate.has(fixture.homeTeam.toString()) || 
        teamsOnDate.has(fixture.awayTeam.toString())) {
      conflicts.push({
        fixtureIndex: index,
        date: dateKey,
        teams: [fixture.homeTeam, fixture.awayTeam]
      });
    }

    teamsOnDate.add(fixture.homeTeam.toString());
    teamsOnDate.add(fixture.awayTeam.toString());
  });

  return conflicts;
};

/**
 * Optimize fixture schedule to minimize travel and conflicts
 */
exports.optimizeSchedule = (fixtures, teams) => {
  // Sort fixtures to minimize back-to-back away games
  const optimized = [...fixtures];
  
  // Group by team and spread out their fixtures
  const teamFixtures = new Map();
  
  teams.forEach(team => {
    teamFixtures.set(team.toString(), []);
  });

  fixtures.forEach((fixture, index) => {
    teamFixtures.get(fixture.homeTeam.toString()).push(index);
    teamFixtures.get(fixture.awayTeam.toString()).push(index);
  });

  // Ensure minimum gap between team's fixtures (at least 3 days)
  teamFixtures.forEach((fixtureIndices, teamId) => {
    for (let i = 1; i < fixtureIndices.length; i++) {
      const prevFixture = optimized[fixtureIndices[i - 1]];
      const currFixture = optimized[fixtureIndices[i]];
      
      const daysDiff = Math.floor(
        (currFixture.scheduledDate - prevFixture.scheduledDate) / (1000 * 60 * 60 * 24)
      );

      if (daysDiff < 3) {
        // Adjust date
        const newDate = new Date(prevFixture.scheduledDate);
        newDate.setDate(newDate.getDate() + 3);
        currFixture.scheduledDate = newDate;
      }
    }
  });

  return optimized;
};
