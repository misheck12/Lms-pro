const Fixture = require('../models/Fixture');
const RefereeProfile = require('../models/RefereeProfile');
const User = require('../models/User');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get referee dashboard overview
 * @route   GET /api/referee-dashboard/overview
 * @access  Private (REFEREE+)
 */
exports.getDashboardOverview = async (req, res) => {
  try {
    const refereeProfile = await RefereeProfile.findOne({ user: req.user._id });
    
    if (!refereeProfile) {
      return res.status(404).json({
        success: false,
        error: 'Referee profile not found'
      });
    }

    // Upcoming assignments
    const upcomingFixtures = await Fixture.find({
      referee: req.user._id,
      status: 'scheduled',
      scheduledDate: { $gte: new Date() }
    })
      .populate('homeTeam awayTeam league division', 'name')
      .sort({ scheduledDate: 1 })
      .limit(5);

    // Recent completed fixtures
    const recentCompleted = await Fixture.find({
      referee: req.user._id,
      status: 'completed'
    })
      .populate('homeTeam awayTeam', 'name')
      .sort({ scheduledDate: -1 })
      .limit(5);

    // Available fixtures count
    const availableCount = await Fixture.countDocuments({
      referee: null,
      status: 'scheduled',
      scheduledDate: { $gte: new Date() },
      league: { $in: req.user.leagues.map(l => l.league) }
    });

    // Statistics
    const totalAssignments = await Fixture.countDocuments({
      referee: req.user._id
    });

    const completedAssignments = await Fixture.countDocuments({
      referee: req.user._id,
      status: 'completed'
    });

    // Notifications
    const notifications = await Notification.find({
      user: req.user._id,
      read: false
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        profile: refereeProfile,
        upcomingFixtures,
        recentCompleted,
        availableCount,
        statistics: {
          total: totalAssignments,
          completed: completedAssignments,
          upcoming: upcomingFixtures.length,
          completionRate: totalAssignments > 0 ? ((completedAssignments / totalAssignments) * 100).toFixed(2) : 0
        },
        notifications
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get assigned fixtures calendar
 * @route   GET /api/referee-dashboard/calendar
 * @access  Private (REFEREE+)
 */
exports.getCalendar = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const query = {
      referee: req.user._id,
      status: { $in: ['scheduled', 'completed'] }
    };

    if (startDate && endDate) {
      query.scheduledDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const fixtures = await Fixture.find(query)
      .populate('homeTeam awayTeam league division', 'name')
      .sort({ scheduledDate: 1 });

    res.status(200).json({
      success: true,
      data: fixtures
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Submit match result
 * @route   POST /api/referee-dashboard/fixtures/:fixtureId/result
 * @access  Private (REFEREE+)
 */
exports.submitMatchResult = async (req, res) => {
  try {
    const { fixtureId } = req.params;
    const { homeScore, awayScore, halfTimeHomeScore, halfTimeAwayScore, events, statistics, notes } = req.body;

    const fixture = await Fixture.findById(fixtureId);
    
    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    // Verify referee assignment
    if (fixture.referee.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to submit result for this fixture'
      });
    }

    // Update fixture result
    fixture.result = {
      homeScore,
      awayScore,
      halfTimeHomeScore,
      halfTimeAwayScore,
      verified: false,
      submittedBy: req.user._id,
      submittedAt: new Date()
    };

    if (events) fixture.events = events;
    if (statistics) fixture.statistics = statistics;
    if (notes) fixture.refereeNotes = notes;
    
    fixture.status = 'completed';
    await fixture.save();

    // Update referee statistics
    const refereeProfile = await RefereeProfile.findOne({ user: req.user._id });
    if (refereeProfile) {
      refereeProfile.performanceStats.matchesOfficiated += 1;
      await refereeProfile.save();
    }

    // Notify league managers
    const leagueManagers = await User.find({
      role: { $gte: 40 },
      'leagues.league': fixture.league
    });

    await Promise.all(leagueManagers.map(manager =>
      Notification.create({
        user: manager._id,
        type: 'match_result_submitted',
        title: 'Match Result Submitted',
        message: `Result submitted for ${fixture.homeTeam} vs ${fixture.awayTeam}`,
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixture._id
        },
        priority: 'normal'
      })
    ));

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'match_result_submitted',
      entityType: 'fixture',
      entityId: fixture._id,
      description: 'Match result submitted by referee',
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
 * @desc    Update availability
 * @route   PUT /api/referee-dashboard/availability
 * @access  Private (REFEREE+)
 */
exports.updateAvailability = async (req, res) => {
  try {
    const { weeklyAvailability, unavailableDates } = req.body;

    const refereeProfile = await RefereeProfile.findOne({ user: req.user._id });
    
    if (!refereeProfile) {
      return res.status(404).json({
        success: false,
        error: 'Referee profile not found'
      });
    }

    if (weeklyAvailability) {
      refereeProfile.availability.weeklyAvailability = weeklyAvailability;
    }

    if (unavailableDates) {
      refereeProfile.availability.unavailableDates = unavailableDates;
    }

    await refereeProfile.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'availability_updated',
      entityType: 'referee_profile',
      entityId: refereeProfile._id,
      description: 'Referee availability updated',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: refereeProfile.availability
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get performance feedback
 * @route   GET /api/referee-dashboard/feedback
 * @access  Private (REFEREE+)
 */
exports.getFeedback = async (req, res) => {
  try {
    const refereeProfile = await RefereeProfile.findOne({ user: req.user._id });
    
    if (!refereeProfile) {
      return res.status(404).json({
        success: false,
        error: 'Referee profile not found'
      });
    }

    // Get fixtures with ratings
    const ratedFixtures = await Fixture.find({
      referee: req.user._id,
      'refereeRating.rating': { $exists: true }
    })
      .populate('homeTeam awayTeam', 'name')
      .sort({ scheduledDate: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      data: {
        performanceStats: refereeProfile.performanceStats,
        ratings: ratedFixtures.map(f => ({
          fixture: {
            id: f._id,
            homeTeam: f.homeTeam?.name,
            awayTeam: f.awayTeam?.name,
            date: f.scheduledDate
          },
          rating: f.refereeRating
        }))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get payment tracking
 * @route   GET /api/referee-dashboard/payments
 * @access  Private (REFEREE+)
 */
exports.getPayments = async (req, res) => {
  try {
    const refereeProfile = await RefereeProfile.findOne({ user: req.user._id });
    
    if (!refereeProfile) {
      return res.status(404).json({
        success: false,
        error: 'Referee profile not found'
      });
    }

    // Get completed fixtures for payment calculation
    const completedFixtures = await Fixture.find({
      referee: req.user._id,
      status: 'completed'
    })
      .populate('league', 'name')
      .sort({ scheduledDate: -1 });

    // Mock payment data - in production, this would come from a Payment model
    const payments = completedFixtures.map(fixture => ({
      fixtureId: fixture._id,
      date: fixture.scheduledDate,
      league: fixture.league?.name,
      amount: refereeProfile.paymentInfo?.ratePerMatch || 100,
      status: 'paid', // or 'pending'
      paidDate: fixture.scheduledDate
    }));

    const totalEarnings = payments.reduce((sum, p) => sum + p.amount, 0);
    const pendingPayments = payments.filter(p => p.status === 'pending');

    res.status(200).json({
      success: true,
      data: {
        paymentInfo: refereeProfile.paymentInfo,
        totalEarnings,
        pendingAmount: pendingPayments.reduce((sum, p) => sum + p.amount, 0),
        payments: payments.slice(0, 20)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get certifications and training materials
 * @route   GET /api/referee-dashboard/certifications
 * @access  Private (REFEREE+)
 */
exports.getCertifications = async (req, res) => {
  try {
    const refereeProfile = await RefereeProfile.findOne({ user: req.user._id });
    
    if (!refereeProfile) {
      return res.status(404).json({
        success: false,
        error: 'Referee profile not found'
      });
    }

    // Mock training materials - in production, this would come from a Training model
    const trainingMaterials = [
      {
        id: '1',
        title: 'Laws of the Game 2024/25',
        type: 'document',
        category: 'rules',
        url: '#',
        uploadedDate: new Date('2024-07-01')
      },
      {
        id: '2',
        title: 'VAR Protocol Training',
        type: 'video',
        category: 'technology',
        url: '#',
        uploadedDate: new Date('2024-08-15')
      },
      {
        id: '3',
        title: 'Offside Decision Making',
        type: 'video',
        category: 'training',
        url: '#',
        uploadedDate: new Date('2024-09-01')
      },
      {
        id: '4',
        title: 'Match Management Best Practices',
        type: 'document',
        category: 'training',
        url: '#',
        uploadedDate: new Date('2024-09-15')
      }
    ];

    res.status(200).json({
      success: true,
      data: {
        licenseInfo: refereeProfile.licenseInfo,
        certifications: refereeProfile.certifications,
        trainingMaterials
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Update certification
 * @route   POST /api/referee-dashboard/certifications
 * @access  Private (REFEREE+)
 */
exports.addCertification = async (req, res) => {
  try {
    const { name, issuedBy, issueDate, expiryDate, certificateNumber } = req.body;

    const refereeProfile = await RefereeProfile.findOne({ user: req.user._id });
    
    if (!refereeProfile) {
      return res.status(404).json({
        success: false,
        error: 'Referee profile not found'
      });
    }

    refereeProfile.certifications.push({
      name,
      issuedBy,
      issueDate,
      expiryDate,
      certificateNumber
    });

    await refereeProfile.save();

    res.status(201).json({
      success: true,
      data: refereeProfile.certifications
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};
