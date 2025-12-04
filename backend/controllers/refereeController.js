const User = require('../models/User');
const Fixture = require('../models/Fixture');
const { ROLES } = require('../constants/roles');
const AuditLog = require('../models/AuditLog');
const { sendNotification } = require('../utils/notificationService');

/**
 * @desc    Get available referees
 * @route   GET /api/referees
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.getReferees = async (req, res) => {
  try {
    const { available, date } = req.query;

    const query = { role: ROLES.REFEREE, isActive: true };

    const referees = await User.find(query)
      .select('name email phone')
      .sort({ name: 1 });

    // If date provided, filter out referees already assigned on that date
    let availableReferees = referees;
    if (date && available === 'true') {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const assignedReferees = await Fixture.find({
        scheduledDate: { $gte: startOfDay, $lte: endOfDay },
        $or: [
          { referee: { $in: referees.map(r => r._id) } },
          { assistantReferees: { $in: referees.map(r => r._id) } },
          { fourthOfficial: { $in: referees.map(r => r._id) } }
        ]
      }).distinct('referee');

      availableReferees = referees.filter(
        r => !assignedReferees.some(ar => ar.toString() === r._id.toString())
      );
    }

    res.status(200).json({
      success: true,
      count: availableReferees.length,
      data: availableReferees
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Assign referee to fixture
 * @route   POST /api/fixtures/:id/assign-referee
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.assignReferee = async (req, res) => {
  try {
    const { refereeId, assistantReferees, fourthOfficial } = req.body;

    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    // Verify referee exists and has correct role
    const referee = await User.findById(refereeId);
    if (!referee || referee.role !== ROLES.REFEREE) {
      return res.status(400).json({
        success: false,
        error: 'Invalid referee'
      });
    }

    // Check if referee is already assigned on same date
    const sameDay = await Fixture.findOne({
      _id: { $ne: fixture._id },
      scheduledDate: {
        $gte: new Date(fixture.scheduledDate.setHours(0, 0, 0, 0)),
        $lte: new Date(fixture.scheduledDate.setHours(23, 59, 59, 999))
      },
      referee: refereeId
    });

    if (sameDay) {
      return res.status(400).json({
        success: false,
        error: 'Referee already assigned to another match on this date'
      });
    }

    fixture.referee = refereeId;
    if (assistantReferees) fixture.assistantReferees = assistantReferees;
    if (fourthOfficial) fixture.fourthOfficial = fourthOfficial;

    await fixture.save();

    // Send notification to referee
    await sendNotification(refereeId, {
      type: 'fixture_scheduled',
      title: 'Match Assignment',
      message: `You have been assigned to referee a match on ${fixture.scheduledDate.toLocaleDateString()}`,
      relatedEntity: {
        entityType: 'fixture',
        entityId: fixture._id
      },
      priority: 'high'
    });

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'referee_assigned',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Referee assigned: ${referee.name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: fixture
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get referee assignments
 * @route   GET /api/referees/:id/assignments
 * @access  Private
 */
exports.getRefereeAssignments = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;

    const query = {
      $or: [
        { referee: req.params.id },
        { assistantReferees: req.params.id },
        { fourthOfficial: req.params.id }
      ]
    };

    if (startDate || endDate) {
      query.scheduledDate = {};
      if (startDate) query.scheduledDate.$gte = new Date(startDate);
      if (endDate) query.scheduledDate.$lte = new Date(endDate);
    }

    if (status) query.status = status;

    const assignments = await Fixture.find(query)
      .populate('homeTeam', 'name shortName')
      .populate('awayTeam', 'name shortName')
      .populate('division', 'name')
      .sort({ scheduledDate: 1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      data: assignments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Auto-assign referees to fixtures
 * @route   POST /api/divisions/:divisionId/auto-assign-referees
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.autoAssignReferees = async (req, res) => {
  try {
    const { divisionId } = req.params;

    // Get all unassigned fixtures
    const fixtures = await Fixture.find({
      division: divisionId,
      referee: null,
      status: 'scheduled'
    }).sort({ scheduledDate: 1 });

    if (fixtures.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No unassigned fixtures found'
      });
    }

    // Get all available referees
    const referees = await User.find({
      role: ROLES.REFEREE,
      isActive: true
    });

    if (referees.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No referees available'
      });
    }

    let assignedCount = 0;
    let refereeIndex = 0;

    // Assign referees in round-robin fashion
    for (const fixture of fixtures) {
      const referee = referees[refereeIndex % referees.length];
      
      // Check if referee is available on this date
      const sameDay = await Fixture.findOne({
        _id: { $ne: fixture._id },
        scheduledDate: {
          $gte: new Date(fixture.scheduledDate.setHours(0, 0, 0, 0)),
          $lte: new Date(fixture.scheduledDate.setHours(23, 59, 59, 999))
        },
        referee: referee._id
      });

      if (!sameDay) {
        fixture.referee = referee._id;
        await fixture.save();
        assignedCount++;

        // Send notification
        await sendNotification(referee._id, {
          type: 'fixture_scheduled',
          title: 'Match Assignment',
          message: `You have been assigned to referee a match on ${fixture.scheduledDate.toLocaleDateString()}`,
          relatedEntity: {
            entityType: 'fixture',
            entityId: fixture._id
          },
          priority: 'medium'
        });
      }

      refereeIndex++;
    }

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'referees_auto_assigned',
      entityType: 'division',
      entityId: divisionId,
      description: `Auto-assigned ${assignedCount} referees`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: `Assigned ${assignedCount} out of ${fixtures.length} fixtures`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
