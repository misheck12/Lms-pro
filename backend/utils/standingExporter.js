const PDFDocument = require('pdfkit');
const { Parser } = require('json2csv');
const Standing = require('../models/Standing');
const Division = require('../models/Division');
const Season = require('../models/Season');
const League = require('../models/League');
const { getStandingsTable } = require('./standingCalculator');

/**
 * Export standings to JSON
 */
exports.exportToJSON = async (divisionId, seasonId) => {
  try {
    const standings = await getStandingsTable(divisionId, seasonId);
    
    // Get metadata
    const division = await Division.findById(divisionId).populate('season league');
    
    const exportData = {
      metadata: {
        league: division.league.name,
        season: division.season.name,
        division: division.name,
        exportDate: new Date().toISOString(),
        totalTeams: standings.length
      },
      standings: standings.map(s => ({
        position: s.position,
        team: s.team.name,
        played: s.played,
        won: s.won,
        drawn: s.drawn,
        lost: s.lost,
        goalsFor: s.goalsFor,
        goalsAgainst: s.goalsAgainst,
        goalDifference: s.goalDifference,
        points: s.points,
        form: s.form.join(''),
        homeRecord: `${s.home.won}-${s.home.drawn}-${s.home.lost}`,
        awayRecord: `${s.away.won}-${s.away.drawn}-${s.away.lost}`,
        cleanSheets: s.cleanSheets,
        currentStreak: `${s.currentStreak.count}${s.currentStreak.type}`
      }))
    };

    return JSON.stringify(exportData, null, 2);
  } catch (error) {
    throw new Error(`Failed to export to JSON: ${error.message}`);
  }
};

/**
 * Export standings to CSV
 */
exports.exportToCSV = async (divisionId, seasonId) => {
  try {
    const standings = await getStandingsTable(divisionId, seasonId);
    
    const data = standings.map(s => ({
      Position: s.position,
      Team: s.team.name,
      Played: s.played,
      Won: s.won,
      Drawn: s.drawn,
      Lost: s.lost,
      'Goals For': s.goalsFor,
      'Goals Against': s.goalsAgainst,
      'Goal Difference': s.goalDifference,
      Points: s.points,
      Form: s.form.join(''),
      'Home Record': `${s.home.won}-${s.home.drawn}-${s.home.lost}`,
      'Away Record': `${s.away.won}-${s.away.drawn}-${s.away.lost}`,
      'Clean Sheets': s.cleanSheets,
      'Failed to Score': s.failedToScore,
      'Current Streak': `${s.currentStreak.count}${s.currentStreak.type}`
    }));

    const fields = [
      'Position', 'Team', 'Played', 'Won', 'Drawn', 'Lost',
      'Goals For', 'Goals Against', 'Goal Difference', 'Points',
      'Form', 'Home Record', 'Away Record', 'Clean Sheets',
      'Failed to Score', 'Current Streak'
    ];

    const parser = new Parser({ fields });
    return parser.parse(data);
  } catch (error) {
    throw new Error(`Failed to export to CSV: ${error.message}`);
  }
};

/**
 * Export standings to PDF
 */
exports.exportToPDF = async (divisionId, seasonId) => {
  try {
    const standings = await getStandingsTable(divisionId, seasonId);
    const division = await Division.findById(divisionId)
      .populate('season')
      .populate('league');

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text(division.league.name, { align: 'center' });
      doc.fontSize(16).text(`${division.season.name} - ${division.name}`, { align: 'center' });
      doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
      doc.moveDown(2);

      // Table header
      const tableTop = doc.y;
      const colWidths = {
        pos: 30,
        team: 150,
        pl: 30,
        w: 25,
        d: 25,
        l: 25,
        gf: 30,
        ga: 30,
        gd: 30,
        pts: 35
      };

      let x = 50;
      doc.fontSize(9).font('Helvetica-Bold');
      
      doc.text('Pos', x, tableTop, { width: colWidths.pos });
      x += colWidths.pos;
      doc.text('Team', x, tableTop, { width: colWidths.team });
      x += colWidths.team;
      doc.text('Pl', x, tableTop, { width: colWidths.pl });
      x += colWidths.pl;
      doc.text('W', x, tableTop, { width: colWidths.w });
      x += colWidths.w;
      doc.text('D', x, tableTop, { width: colWidths.d });
      x += colWidths.d;
      doc.text('L', x, tableTop, { width: colWidths.l });
      x += colWidths.l;
      doc.text('GF', x, tableTop, { width: colWidths.gf });
      x += colWidths.gf;
      doc.text('GA', x, tableTop, { width: colWidths.ga });
      x += colWidths.ga;
      doc.text('GD', x, tableTop, { width: colWidths.gd });
      x += colWidths.gd;
      doc.text('Pts', x, tableTop, { width: colWidths.pts });

      // Draw line
      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

      // Table rows
      doc.font('Helvetica');
      let y = tableTop + 20;

      standings.forEach((standing, index) => {
        if (y > 700) {
          doc.addPage();
          y = 50;
        }

        x = 50;
        
        // Position with color coding
        if (index < 4) {
          doc.fillColor('green');
        } else if (index >= standings.length - 3) {
          doc.fillColor('red');
        } else {
          doc.fillColor('black');
        }
        
        doc.text(standing.position, x, y, { width: colWidths.pos });
        doc.fillColor('black');
        
        x += colWidths.pos;
        doc.text(standing.team.name.substring(0, 25), x, y, { width: colWidths.team });
        x += colWidths.team;
        doc.text(standing.played, x, y, { width: colWidths.pl });
        x += colWidths.pl;
        doc.text(standing.won, x, y, { width: colWidths.w });
        x += colWidths.w;
        doc.text(standing.drawn, x, y, { width: colWidths.d });
        x += colWidths.d;
        doc.text(standing.lost, x, y, { width: colWidths.l });
        x += colWidths.l;
        doc.text(standing.goalsFor, x, y, { width: colWidths.gf });
        x += colWidths.gf;
        doc.text(standing.goalsAgainst, x, y, { width: colWidths.ga });
        x += colWidths.ga;
        
        // Goal difference with sign
        const gdText = standing.goalDifference > 0 ? `+${standing.goalDifference}` : standing.goalDifference;
        doc.text(gdText, x, y, { width: colWidths.gd });
        x += colWidths.gd;
        
        doc.font('Helvetica-Bold').text(standing.points, x, y, { width: colWidths.pts });
        doc.font('Helvetica');

        y += 20;
      });

      // Footer with legend
      doc.moveDown(2);
      doc.fontSize(8);
      doc.fillColor('green').text('■ ', { continued: true }).fillColor('black').text('Promotion/Champions League', { continued: false });
      doc.fillColor('red').text('■ ', { continued: true }).fillColor('black').text('Relegation');
      
      doc.moveDown();
      doc.fontSize(7).text('Pl=Played, W=Won, D=Drawn, L=Lost, GF=Goals For, GA=Goals Against, GD=Goal Difference, Pts=Points');

      doc.end();
    });
  } catch (error) {
    throw new Error(`Failed to export to PDF: ${error.message}`);
  }
};

/**
 * Export detailed standings with statistics
 */
exports.exportDetailedJSON = async (divisionId, seasonId) => {
  try {
    const standings = await getStandingsTable(divisionId, seasonId);
    const division = await Division.findById(divisionId)
      .populate('season')
      .populate('league');

    const exportData = {
      metadata: {
        league: {
          id: division.league._id,
          name: division.league.name
        },
        season: {
          id: division.season._id,
          name: division.season.name,
          startDate: division.season.startDate,
          endDate: division.season.endDate
        },
        division: {
          id: division._id,
          name: division.name
        },
        exportDate: new Date().toISOString(),
        totalTeams: standings.length
      },
      standings: standings.map(s => ({
        position: s.position,
        previousPosition: s.previousPosition,
        positionChange: s.positionChange,
        team: {
          id: s.team._id,
          name: s.team.name,
          shortName: s.team.shortName
        },
        overall: {
          played: s.played,
          won: s.won,
          drawn: s.drawn,
          lost: s.lost,
          goalsFor: s.goalsFor,
          goalsAgainst: s.goalsAgainst,
          goalDifference: s.goalDifference,
          points: s.points
        },
        home: {
          played: s.home.played,
          won: s.home.won,
          drawn: s.home.drawn,
          lost: s.home.lost,
          goalsFor: s.home.goalsFor,
          goalsAgainst: s.home.goalsAgainst
        },
        away: {
          played: s.away.played,
          won: s.away.won,
          drawn: s.away.drawn,
          lost: s.away.lost,
          goalsFor: s.away.goalsFor,
          goalsAgainst: s.away.goalsAgainst
        },
        form: s.form,
        streak: {
          type: s.currentStreak.type,
          count: s.currentStreak.count
        },
        statistics: {
          cleanSheets: s.cleanSheets,
          failedToScore: s.failedToScore,
          averageGoalsScored: s.played > 0 ? (s.goalsFor / s.played).toFixed(2) : 0,
          averageGoalsConceded: s.played > 0 ? (s.goalsAgainst / s.played).toFixed(2) : 0,
          winPercentage: s.played > 0 ? ((s.won / s.played) * 100).toFixed(1) : 0
        }
      }))
    };

    return JSON.stringify(exportData, null, 2);
  } catch (error) {
    throw new Error(`Failed to export detailed JSON: ${error.message}`);
  }
};
