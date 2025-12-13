const User = require('../models/User');
const RefereeProfile = require('../models/RefereeProfile');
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
 * @desc    Get available fixtures for claiming
 * @route   GET /api/referees/available-fixtures
 * @access  Private (REFEREE)
 */
exports.getAvailableFixtures = async (req, res) => {
  try {
    const { divisionId, startDate, endDate } = req.query;

    // Get referee profile
    const profile = await RefereeProfile.findOne({ user: req.user._id });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Referee profile not found'
      });
    }

    // Build query for unassigned fixtures
    const query = {
      referee: null,
      status: 'scheduled'
    };

    // Filter by preferred divisions if specified
    if (divisionId) {
      query.division = divisionId;
    } else if (profile.preferredDivisions && profile.preferredDivisions.length > 0) {
      query.division = { $in: profile.preferredDivisions };
    }

    // Date range filter
    if (startDate || endDate) {
      query.scheduledDate = {};
      if (startDate) query.scheduledDate.$gte = new Date(startDate);
      if (endDate) query.scheduledDate.$lte = new Date(endDate);
    } else {
      // Default to future fixtures only
      query.scheduledDate = { $gte: new Date() };
    }

    const fixtures = await Fixture.find(query)
      .populate('homeTeam', 'name shortName logo')
      .populate('awayTeam', 'name shortName logo')
      .populate('division', 'name')
      .populate('league', 'name')
      .sort({ scheduledDate: 1 })
      .limit(50);

    // Check eligibility for each fixture
    const fixturesWithEligibility = await Promise.all(
      fixtures.map(async (fixture) => {
        const eligibility = await checkRefereeEligibility(req.user._id, fixture, profile);
        return {
          ...fixture.toObject(),
          eligibility
        };
      })
    );

    res.status(200).json({
      success: true,
      count: fixturesWithEligibility.length,
      data: fixturesWithEligibility
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Claim a fixture
 * @route   POST /api/referees/fixtures/:id/claim
 * @access  Private (REFEREE)
 */
exports.claimFixture = async (req, res) => {
  try {
    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    // Check if already assigned
    if (fixture.referee) {
      return res.status(400).json({
        success: false,
        error: 'Fixture already has an assigned referee'
      });
    }

    // Get referee profile
    const profile = await RefereeProfile.findOne({ user: req.user._id });
    
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Referee profile not found'
      });
    }

    // Check eligibility
    const eligibility = await checkRefereeEligibility(req.user._id, fixture, profile);
    
    if (!eligibility.eligible) {
      return res.status(400).json({
        success: false,
        error: eligibility.reason,
        details: eligibility
      });
    }

    // Assign referee
    fixture.referee = req.user._id;
    await fixture.save();

    // Send notification to league manager
    const leagueManagers = await User.find({
      role: { $gte: ROLES.LEAGUE_MANAGER },
      'leagues.league': fixture.league
    });

    for (const manager of leagueManagers) {
      await sendNotification(manager._id, {
        type: 'fixture_claimed',
        title: 'Fixture Claimed',
        message: `${req.user.name} has claimed to referee a match on ${fixture.scheduledDate.toLocaleDateString()}`,
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixture._id
        },
        priority: 'medium'
      });
    }

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'fixture_claimed',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Referee claimed fixture: ${fixture.homeTeam} vs ${fixture.awayTeam}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Fixture claimed successfully',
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
 * @desc    Unclaim a fixture
 * @route   POST /api/referees/fixtures/:id/unclaim
 * @access  Private (REFEREE)
 */
exports.unclaimFixture = async (req, res) => {
  try {
    const { reason } = req.body;
    
    const fixture = await Fixture.findById(req.params.id);

    if (!fixture) {
      return res.status(404).json({
        success: false,
        error: 'Fixture not found'
      });
    }

    // Check if referee is assigned to this fixture
    if (fixture.referee.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'You are not assigned to this fixture'
      });
    }

    // Check if fixture is too close (e.g., within 48 hours)
    const hoursUntilMatch = (fixture.scheduledDate - new Date()) / (1000 * 60 * 60);
    if (hoursUntilMatch < 48) {
      return res.status(400).json({
        success: false,
        error: 'Cannot unclaim fixture within 48 hours of match time'
      });
    }

    // Remove referee assignment
    fixture.referee = null;
    await fixture.save();

    // Send notification to league manager
    const leagueManagers = await User.find({
      role: { $gte: ROLES.LEAGUE_MANAGER },
      'leagues.league': fixture.league
    });

    for (const manager of leagueManagers) {
      await sendNotification(manager._id, {
        type: 'fixture_unclaimed',
        title: 'Fixture Unclaimed',
        message: `${req.user.name} has unclaimed a match on ${fixture.scheduledDate.toLocaleDateString()}. Reason: ${reason || 'Not specified'}`,
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixture._id
        },
        priority: 'high'
      });
    }

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'fixture_unclaimed',
      entityType: 'fixture',
      entityId: fixture._id,
      description: `Referee unclaimed fixture. Reason: ${reason || 'Not specified'}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      message: 'Fixture unclaimed successfully',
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
 * Helper function to check referee eligibility for a fixture
 */
async function checkRefereeEligibility(refereeId, fixture, profile) {
  const eligibility = {
    eligible: true,
    reason: null,
    checks: {
      isActive: true,
      notSuspended: true,
      availableOnDay: true,
      notUnavailable: true,
      noConflict: true,
      withinCapacity: true,
      withinTravelDistance: true
    }
  };

  // Check if profile is active
  if (!profile.isActive) {
    eligibility.eligible = false;
    eligibility.reason = 'Profile is not active';
    eligibility.checks.isActive = false;
    return eligibility;
  }

  // Check if suspended
  if (profile.suspendedUntil && new Date(profile.suspendedUntil) >= fixture.scheduledDate) {
    eligibility.eligible = false;
    eligibility.reason = `Suspended until ${profile.suspendedUntil.toLocaleDateString()}`;
    eligibility.checks.notSuspended = false;
    return eligibility;
  }

  // Check day of week availability
  const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][fixture.scheduledDate.getDay()];
  if (!profile.availability[dayOfWeek]) {
    eligibility.eligible = false;
    eligibility.reason = `Not available on ${dayOfWeek}s`;
    eligibility.checks.availableOnDay = false;
    return eligibility;
  }

  // Check unavailable dates
  const isUnavailable = profile.unavailableDates.some(period => {
    return fixture.scheduledDate >= period.startDate && fixture.scheduledDate <= period.endDate;
  });
  
  if (isUnavailable) {
    eligibility.eligible = false;
    eligibility.reason = 'Marked as unavailable on this date';
    eligibility.checks.notUnavailable = false;
    return eligibility;
  }

  // Check for conflicts (already assigned on same day)
  const startOfDay = new Date(fixture.scheduledDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(fixture.scheduledDate);
  endOfDay.setHours(23, 59, 59, 999);

  const conflictingFixture = await Fixture.findOne({
    _id: { $ne: fixture._id },
    scheduledDate: { $gte: startOfDay, $lte: endOfDay },
    $or: [
      { referee: refereeId },
      { assistantReferees: refereeId },
      { fourthOfficial: refereeId }
    ]
  });

  if (conflictingFixture) {
    eligibility.eligible = false;
    eligibility.reason = 'Already assigned to another match on this date';
    eligibility.checks.noConflict = false;
    return eligibility;
  }

  // Check weekly capacity
  const weekStart = new Date(fixture.scheduledDate);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);
  
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const weeklyMatches = await Fixture.countDocuments({
    scheduledDate: { $gte: weekStart, $lt: weekEnd },
    referee: refereeId
  });

  if (weeklyMatches >= profile.maxMatchesPerWeek) {
    eligibility.eligible = false;
    eligibility.reason = `Maximum matches per week (${profile.maxMatchesPerWeek}) reached`;
    eligibility.checks.withinCapacity = false;
    return eligibility;
  }

  // Check daily capacity
  const dailyMatches = await Fixture.countDocuments({
    scheduledDate: { $gte: startOfDay, $lte: endOfDay },
    referee: refereeId
  });

  if (dailyMatches >= profile.maxMatchesPerDay) {
    eligibility.eligible = false;
    eligibility.reason = `Maximum matches per day (${profile.maxMatchesPerDay}) reached`;
    eligibility.checks.withinCapacity = false;
    return eligibility;
  }

  return eligibility;
}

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

/**
 * @desc    Create/Update referee profile
 * @route   POST /api/referees/profile
 * @access  Private (REFEREE)
 */
exports.createOrUpdateProfile = async (req, res) => {
  try {
    const profileData = {
      user: req.user._id,
      ...req.body
    };

    let profile = await RefereeProfile.findOne({ user: req.user._id });

    if (profile) {
      // Update existing profile
      profile = await RefereeProfile.findOneAndUpdate(
        { user: req.user._id },
        profileData,
        { new: true, runValidators: true }
      ).populate('user', 'name email phone');
    } else {
      // Create new profile
      profile = await RefereeProfile.create(profileData);
      await profile.populate('user', 'name email phone');
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get referee profile
 * @route   GET /api/referees/:id/profile
 * @access  Public
 */
exports.getRefereeProfile = async (req, res) => {
  try {
    const profile = await RefereeProfile.findOne({ user: req.params.id })
      .populate('user', 'name email phone avatar')
      .populate('preferredDivisions', 'name');

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Update referee availability
 * @route   PUT /api/referees/availability
 * @access  Private (REFEREE)
 */
exports.updateAvailability = async (req, res) => {
  try {
    const { availability, unavailableDates, maxMatchesPerWeek, maxMatchesPerDay } = req.body;

    const profile = await RefereeProfile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found. Please create a profile first.'
      });
    }

    if (availability) profile.availability = availability;
    if (unavailableDates) profile.unavailableDates = unavailableDates;
    if (maxMatchesPerWeek) profile.maxMatchesPerWeek = maxMatchesPerWeek;
    if (maxMatchesPerDay) profile.maxMatchesPerDay = maxMatchesPerDay;

    await profile.save();

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Rate referee performance
 * @route   POST /api/referees/:id/rate
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.rateReferee = async (req, res) => {
  try {
    const { fixtureId, rating, categories, comment } = req.body;

    const profile = await RefereeProfile.findOne({ user: req.params.id });

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Referee profile not found'
      });
    }

    // Check if already rated for this fixture
    const existingRating = profile.ratings.find(
      r => r.fixture.toString() === fixtureId && r.ratedBy.toString() === req.user._id.toString()
    );

    if (existingRating) {
      return res.status(400).json({
        success: false,
        error: 'You have already rated this referee for this match'
      });
    }

    profile.addRating({
      fixture: fixtureId,
      ratedBy: req.user._id,
      rating,
      categories,
      comment
    });

    await profile.save();

    // Log the action
    await AuditLog.logAction({
      user: req.user._id,
      action: 'referee_rated',
      entityType: 'referee',
      entityId: req.params.id,
      description: `Referee rated: ${rating}/5`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      status: 'success'
    });

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * @desc    Get referee statistics
 * @route   GET /api/referees/:id/statistics
 * @access  Public
 */
exports.getRefereeStatistics = async (req, res) => {
  try {
    const profile = await RefereeProfile.findOne({ user: req.params.id })
      .populate('user', 'name');

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    // Get recent ratings
    const recentRatings = profile.ratings
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 10);

    // Calculate category averages
    const categoryAverages = {
      decisionMaking: 0,
      positioning: 0,
      communication: 0,
      fitness: 0,
      consistency: 0
    };

    if (profile.ratings.length > 0) {
      profile.ratings.forEach(rating => {
        if (rating.categories) {
          Object.keys(categoryAverages).forEach(key => {
            categoryAverages[key] += rating.categories[key] || 0;
          });
        }
      });

      Object.keys(categoryAverages).forEach(key => {
        categoryAverages[key] = (categoryAverages[key] / profile.ratings.length).toFixed(2);
      });
    }

    res.status(200).json({
      success: true,
      data: {
        referee: profile.user,
        statistics: profile.statistics,
        completionRate: profile.completionRate,
        categoryAverages,
        recentRatings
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
 * @desc    Get all referee profiles with filters
 * @route   GET /api/referees/profiles
 * @access  Private (LEAGUE_MANAGER+)
 */
exports.getAllRefereeProfiles = async (req, res) => {
  try {
    const { minRating, licenseLevel, isActive, sortBy } = req.query;

    const query = {};
    if (minRating) query['statistics.averageRating'] = { $gte: parseFloat(minRating) };
    if (licenseLevel) query.licenseLevel = licenseLevel;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    let sort = {};
    if (sortBy === 'rating') sort = { 'statistics.averageRating': -1 };
    else if (sortBy === 'experience') sort = { yearsOfExperience: -1 };
    else if (sortBy === 'matches') sort = { 'statistics.totalMatches': -1 };
    else sort = { createdAt: -1 };

    const profiles = await RefereeProfile.find(query)
      .populate('user', 'name email phone avatar')
      .sort(sort);

    res.status(200).json({
      success: true,
      count: profiles.length,
      data: profiles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
