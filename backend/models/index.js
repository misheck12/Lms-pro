// Central export for all models
module.exports = {
  User: require('./User'),
  League: require('./League'),
  Season: require('./Season'),
  Division: require('./Division'),
  Team: require('./Team'),
  Fixture: require('./Fixture'),
  Standing: require('./Standing'),
  MatchLineup: require('./MatchLineup'),
  Notification: require('./Notification'),
  AuditLog: require('./AuditLog'),
  Event: require('./Event'), // Deprecated, use Fixture
  Zone: require('./Zone'),
  PromotionRelegation: require('./PromotionRelegation'),
  NationalPlayoff: require('./NationalPlayoff')
};
