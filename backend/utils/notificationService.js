const Notification = require('../models/Notification');

/**
 * Send notification to a single user
 */
exports.sendNotification = async (recipientId, notificationData) => {
  try {
    return await Notification.createNotification({
      recipient: recipientId,
      ...notificationData
    });
  } catch (error) {
    console.error('Failed to send notification:', error);
    throw error;
  }
};

/**
 * Send notification to multiple users
 */
exports.sendBulkNotifications = async (recipientIds, notificationData) => {
  try {
    return await Notification.sendBulkNotifications(recipientIds, notificationData);
  } catch (error) {
    console.error('Failed to send bulk notifications:', error);
    throw error;
  }
};

/**
 * Notify about fixture schedule
 */
exports.notifyFixtureScheduled = async (fixture) => {
  const Team = require('../models/Team');
  
  const homeTeam = await Team.findById(fixture.homeTeam).populate('manager players.user');
  const awayTeam = await Team.findById(fixture.awayTeam).populate('manager players.user');
  
  const recipients = [
    homeTeam.manager,
    awayTeam.manager,
    ...homeTeam.players.map(p => p.user).filter(Boolean),
    ...awayTeam.players.map(p => p.user).filter(Boolean)
  ].map(u => u._id);
  
  await this.sendBulkNotifications(recipients, {
    type: 'fixture_scheduled',
    title: 'New Match Scheduled',
    message: `${homeTeam.name} vs ${awayTeam.name} on ${fixture.scheduledDate.toLocaleDateString()}`,
    relatedEntity: {
      entityType: 'fixture',
      entityId: fixture._id
    },
    priority: 'medium'
  });
};

/**
 * Notify about result posted
 */
exports.notifyResultPosted = async (fixture) => {
  const Team = require('../models/Team');
  
  const homeTeam = await Team.findById(fixture.homeTeam).populate('manager');
  const awayTeam = await Team.findById(fixture.awayTeam).populate('manager');
  
  const recipients = [homeTeam.manager._id, awayTeam.manager._id];
  
  await this.sendBulkNotifications(recipients, {
    type: 'result_posted',
    title: 'Match Result Posted',
    message: `${homeTeam.name} ${fixture.result.homeScore} - ${fixture.result.awayScore} ${awayTeam.name}`,
    relatedEntity: {
      entityType: 'fixture',
      entityId: fixture._id
    },
    priority: 'high'
  });
};

/**
 * Notify about role assignment
 */
exports.notifyRoleAssigned = async (userId, role, leagueName) => {
  const { ROLE_NAMES } = require('../constants/roles');
  
  await this.sendNotification(userId, {
    type: 'role_assigned',
    title: 'New Role Assigned',
    message: `You have been assigned the role of ${ROLE_NAMES[role]} for ${leagueName}`,
    priority: 'high'
  });
};

/**
 * Notify team about player addition
 */
exports.notifyPlayerAdded = async (teamId, playerName) => {
  const Team = require('../models/Team');
  const team = await Team.findById(teamId).populate('manager players.user');
  
  const recipients = [
    team.manager._id,
    ...team.players.map(p => p.user?._id).filter(Boolean)
  ];
  
  await this.sendBulkNotifications(recipients, {
    type: 'player_added',
    title: 'New Player Added',
    message: `${playerName} has been added to ${team.name}`,
    relatedEntity: {
      entityType: 'team',
      entityId: teamId
    },
    priority: 'medium'
  });
};
