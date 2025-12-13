const Notification = require('../models/Notification');
const User = require('../models/User');
const { ROLES } = require('../config/permissions');

/**
 * Notification Service
 * Handles role-specific notification creation and delivery
 */

class NotificationService {
  /**
   * SUPERADMIN Notifications
   */
  static async sendSystemAlert(message, priority = 'high', details = {}) {
    const superadmins = await User.find({ role: ROLES.SUPERADMIN }).select('_id');
    return await Notification.sendBulkNotifications(
      superadmins.map(u => u._id),
      {
        type: 'system_alert',
        category: 'system',
        title: 'System Alert',
        message,
        priority,
        ...details
      }
    );
  }

  static async sendSecurityEvent(message, severity = 'high', details = {}) {
    const superadmins = await User.find({ role: ROLES.SUPERADMIN }).select('_id');
    return await Notification.sendBulkNotifications(
      superadmins.map(u => u._id),
      {
        type: 'security_event',
        category: 'security',
        title: 'Security Event',
        message,
        priority: severity === 'critical' ? 'urgent' : 'high',
        ...details
      }
    );
  }

  static async sendDatabaseAlert(message, details = {}) {
    const superadmins = await User.find({ role: ROLES.SUPERADMIN }).select('_id');
    return await Notification.sendBulkNotifications(
      superadmins.map(u => u._id),
      {
        type: 'database_alert',
        category: 'system',
        title: 'Database Alert',
        message,
        priority: 'high',
        ...details
      }
    );
  }

  /**
   * LEAGUE_ADMIN Notifications
   */
  static async sendLeagueIssue(leagueId, message, priority = 'medium', details = {}) {
    const admins = await User.find({
      role: { $gte: ROLES.LEAGUE_ADMIN },
      'leagues.league': leagueId
    }).select('_id');

    return await Notification.sendBulkNotifications(
      admins.map(u => u._id),
      {
        type: 'league_issue',
        category: 'general',
        title: 'League Issue',
        message,
        priority,
        relatedEntity: {
          entityType: 'league',
          entityId: leagueId
        },
        ...details
      }
    );
  }

  static async sendFinancialAlert(leagueId, message, amount, details = {}) {
    const admins = await User.find({
      role: { $gte: ROLES.LEAGUE_ADMIN },
      'leagues.league': leagueId
    }).select('_id');

    return await Notification.sendBulkNotifications(
      admins.map(u => u._id),
      {
        type: 'financial_alert',
        category: 'financial',
        title: 'Financial Alert',
        message: `${message} - Amount: $${amount}`,
        priority: 'high',
        relatedEntity: {
          entityType: 'league',
          entityId: leagueId
        },
        ...details
      }
    );
  }

  static async sendBudgetWarning(leagueId, message, details = {}) {
    const admins = await User.find({
      role: { $gte: ROLES.LEAGUE_ADMIN },
      'leagues.league': leagueId
    }).select('_id');

    return await Notification.sendBulkNotifications(
      admins.map(u => u._id),
      {
        type: 'budget_warning',
        category: 'financial',
        title: 'Budget Warning',
        message,
        priority: 'medium',
        relatedEntity: {
          entityType: 'league',
          entityId: leagueId
        },
        ...details
      }
    );
  }

  static async sendPaymentDue(userId, message, amount, dueDate, details = {}) {
    return await Notification.createNotification({
      recipient: userId,
      type: 'payment_due',
      category: 'financial',
      title: 'Payment Due',
      message: `${message} - Amount: $${amount} - Due: ${dueDate}`,
      priority: 'high',
      ...details
    });
  }

  /**
   * LEAGUE_MANAGER Notifications
   */
  static async sendScheduleChange(fixtureId, message, affectedUsers = [], details = {}) {
    return await Notification.sendBulkNotifications(
      affectedUsers,
      {
        type: 'schedule_change',
        category: 'schedule',
        title: 'Schedule Change',
        message,
        priority: 'high',
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixtureId
        },
        ...details
      }
    );
  }

  static async sendTeamIssue(teamId, message, priority = 'medium', details = {}) {
    const Team = require('../models/Team');
    const team = await Team.findById(teamId).populate('manager');
    
    const managers = await User.find({
      $or: [
        { _id: team.manager },
        { role: { $gte: ROLES.LEAGUE_MANAGER }, 'leagues.league': team.league }
      ]
    }).select('_id');

    return await Notification.sendBulkNotifications(
      managers.map(u => u._id),
      {
        type: 'team_issue',
        category: 'team',
        title: 'Team Issue',
        message,
        priority,
        relatedEntity: {
          entityType: 'team',
          entityId: teamId
        },
        ...details
      }
    );
  }

  static async sendRefereeUnavailable(fixtureId, refereeName, details = {}) {
    const Fixture = require('../models/Fixture');
    const fixture = await Fixture.findById(fixtureId).populate('league');
    
    const managers = await User.find({
      role: { $gte: ROLES.LEAGUE_MANAGER },
      'leagues.league': fixture.league._id
    }).select('_id');

    return await Notification.sendBulkNotifications(
      managers.map(u => u._id),
      {
        type: 'referee_unavailable',
        category: 'referee',
        title: 'Referee Unavailable',
        message: `Referee ${refereeName} is unavailable for the scheduled match`,
        priority: 'high',
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixtureId
        },
        ...details
      }
    );
  }

  static async sendVenueConflict(fixtureId, venueName, details = {}) {
    const Fixture = require('../models/Fixture');
    const fixture = await Fixture.findById(fixtureId).populate('league');
    
    const managers = await User.find({
      role: { $gte: ROLES.LEAGUE_MANAGER },
      'leagues.league': fixture.league._id
    }).select('_id');

    return await Notification.sendBulkNotifications(
      managers.map(u => u._id),
      {
        type: 'venue_conflict',
        category: 'schedule',
        title: 'Venue Conflict',
        message: `Venue conflict detected at ${venueName}`,
        priority: 'high',
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixtureId
        },
        ...details
      }
    );
  }

  /**
   * TEAM_MANAGER Notifications
   */
  static async sendPlayerUpdate(teamId, message, playerId, details = {}) {
    const Team = require('../models/Team');
    const team = await Team.findById(teamId).populate('manager');

    return await Notification.createNotification({
      recipient: team.manager._id,
      type: 'player_update',
      category: 'player',
      title: 'Player Update',
      message,
      priority: 'medium',
      relatedEntity: {
        entityType: 'team',
        entityId: teamId
      },
      ...details
    });
  }

  static async sendMatchReminder(teamId, fixtureId, matchDate, details = {}) {
    const Team = require('../models/Team');
    const team = await Team.findById(teamId).populate('manager');

    return await Notification.createNotification({
      recipient: team.manager._id,
      type: 'match_reminder',
      category: 'schedule',
      title: 'Match Reminder',
      message: `Upcoming match on ${matchDate}`,
      priority: 'medium',
      relatedEntity: {
        entityType: 'fixture',
        entityId: fixtureId
      },
      action: {
        label: 'View Match',
        url: `/fixtures/${fixtureId}`
      },
      ...details
    });
  }

  static async sendLineupDue(teamId, fixtureId, deadline, details = {}) {
    const Team = require('../models/Team');
    const team = await Team.findById(teamId).populate('manager');

    return await Notification.createNotification({
      recipient: team.manager._id,
      type: 'lineup_due',
      category: 'team',
      title: 'Lineup Submission Due',
      message: `Please submit your lineup by ${deadline}`,
      priority: 'high',
      relatedEntity: {
        entityType: 'fixture',
        entityId: fixtureId
      },
      action: {
        label: 'Submit Lineup',
        url: `/fixtures/${fixtureId}/lineup`
      },
      ...details
    });
  }

  static async sendPlayerInjury(teamId, playerName, severity, details = {}) {
    const Team = require('../models/Team');
    const team = await Team.findById(teamId).populate('manager');

    return await Notification.createNotification({
      recipient: team.manager._id,
      type: 'player_injury',
      category: 'player',
      title: 'Player Injury Report',
      message: `${playerName} - ${severity} injury reported`,
      priority: severity === 'serious' ? 'high' : 'medium',
      relatedEntity: {
        entityType: 'team',
        entityId: teamId
      },
      ...details
    });
  }

  /**
   * REFEREE Notifications
   */
  static async sendNewAssignment(refereeId, fixtureId, matchDetails, details = {}) {
    return await Notification.createNotification({
      recipient: refereeId,
      type: 'new_assignment',
      category: 'referee',
      title: 'New Match Assignment',
      message: `You have been assigned to officiate: ${matchDetails}`,
      priority: 'high',
      relatedEntity: {
        entityType: 'fixture',
        entityId: fixtureId
      },
      action: {
        label: 'View Assignment',
        url: `/referee-dashboard`
      },
      ...details
    });
  }

  static async sendAssignmentChange(refereeId, fixtureId, changeDetails, details = {}) {
    return await Notification.createNotification({
      recipient: refereeId,
      type: 'assignment_change',
      category: 'referee',
      title: 'Assignment Change',
      message: changeDetails,
      priority: 'high',
      relatedEntity: {
        entityType: 'fixture',
        entityId: fixtureId
      },
      ...details
    });
  }

  static async sendPaymentProcessed(refereeId, amount, matchCount, details = {}) {
    return await Notification.createNotification({
      recipient: refereeId,
      type: 'payment_processed',
      category: 'financial',
      title: 'Payment Processed',
      message: `Payment of $${amount} for ${matchCount} matches has been processed`,
      priority: 'medium',
      ...details
    });
  }

  static async sendCertificationExpiring(refereeId, certName, expiryDate, details = {}) {
    return await Notification.createNotification({
      recipient: refereeId,
      type: 'certification_expiring',
      category: 'referee',
      title: 'Certification Expiring',
      message: `Your ${certName} certification expires on ${expiryDate}`,
      priority: 'high',
      action: {
        label: 'Renew Certification',
        url: '/referee-dashboard'
      },
      ...details
    });
  }

  /**
   * DATA_CLERK Notifications
   */
  static async sendDataValidationError(userId, fixtureId, errorDetails, details = {}) {
    return await Notification.createNotification({
      recipient: userId,
      type: 'data_validation_error',
      category: 'data',
      title: 'Data Validation Error',
      message: `Validation error in match data: ${errorDetails}`,
      priority: 'high',
      relatedEntity: {
        entityType: 'fixture',
        entityId: fixtureId
      },
      action: {
        label: 'Fix Data',
        url: `/data-clerk`
      },
      ...details
    });
  }

  static async sendImportStatus(userId, status, recordCount, details = {}) {
    return await Notification.createNotification({
      recipient: userId,
      type: 'import_status',
      category: 'data',
      title: 'Data Import Status',
      message: `Import ${status}: ${recordCount} records processed`,
      priority: status === 'failed' ? 'high' : 'medium',
      ...details
    });
  }

  static async sendDataConflict(userId, fixtureId, conflictDetails, details = {}) {
    return await Notification.createNotification({
      recipient: userId,
      type: 'data_conflict',
      category: 'data',
      title: 'Data Conflict Detected',
      message: conflictDetails,
      priority: 'high',
      relatedEntity: {
        entityType: 'fixture',
        entityId: fixtureId
      },
      ...details
    });
  }

  static async sendEntryRequired(userId, fixtureId, matchDetails, details = {}) {
    return await Notification.createNotification({
      recipient: userId,
      type: 'entry_required',
      category: 'data',
      title: 'Data Entry Required',
      message: `Match data entry needed: ${matchDetails}`,
      priority: 'medium',
      relatedEntity: {
        entityType: 'fixture',
        entityId: fixtureId
      },
      action: {
        label: 'Enter Data',
        url: `/data-clerk`
      },
      ...details
    });
  }

  /**
   * VIEWER Notifications
   */
  static async sendFavoriteTeamUpdate(userId, teamId, message, details = {}) {
    return await Notification.createNotification({
      recipient: userId,
      type: 'favorite_team_update',
      category: 'general',
      title: 'Favorite Team Update',
      message,
      priority: 'low',
      relatedEntity: {
        entityType: 'team',
        entityId: teamId
      },
      ...details
    });
  }

  static async sendLeagueNews(leagueId, title, message, details = {}) {
    // Send to all users following the league
    const users = await User.find({
      'leagues.league': leagueId
    }).select('_id');

    return await Notification.sendBulkNotifications(
      users.map(u => u._id),
      {
        type: 'league_news',
        category: 'general',
        title,
        message,
        priority: 'low',
        relatedEntity: {
          entityType: 'league',
          entityId: leagueId
        },
        ...details
      }
    );
  }

  static async sendMatchResult(fixtureId, result, details = {}) {
    const Fixture = require('../models/Fixture');
    const fixture = await Fixture.findById(fixtureId)
      .populate('homeTeam awayTeam league');

    // Send to users following either team
    const users = await User.find({
      'leagues.league': fixture.league._id
    }).select('_id');

    return await Notification.sendBulkNotifications(
      users.map(u => u._id),
      {
        type: 'match_result',
        category: 'general',
        title: 'Match Result',
        message: result,
        priority: 'low',
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixtureId
        },
        action: {
          label: 'View Match',
          url: `/fixtures/${fixtureId}`
        },
        ...details
      }
    );
  }

  /**
   * Common Notifications
   */
  static async sendFixtureScheduled(fixtureId, matchDetails, affectedUsers, details = {}) {
    return await Notification.sendBulkNotifications(
      affectedUsers,
      {
        type: 'fixture_scheduled',
        category: 'schedule',
        title: 'Match Scheduled',
        message: matchDetails,
        priority: 'medium',
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixtureId
        },
        ...details
      }
    );
  }

  static async sendFixtureCancelled(fixtureId, reason, affectedUsers, details = {}) {
    return await Notification.sendBulkNotifications(
      affectedUsers,
      {
        type: 'fixture_cancelled',
        category: 'schedule',
        title: 'Match Cancelled',
        message: `Match cancelled: ${reason}`,
        priority: 'high',
        relatedEntity: {
          entityType: 'fixture',
          entityId: fixtureId
        },
        ...details
      }
    );
  }

  static async sendRoleAssigned(userId, roleName, assignedBy, details = {}) {
    return await Notification.createNotification({
      recipient: userId,
      sender: assignedBy,
      type: 'role_assigned',
      category: 'general',
      title: 'Role Assigned',
      message: `You have been assigned the role: ${roleName}`,
      priority: 'high',
      ...details
    });
  }
}

module.exports = NotificationService;
