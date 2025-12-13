const express = require('express');
const {
  getFixtures,
  getFixture,
  createFixture,
  updateFixture,
  deleteFixture,
  getMatchSummary
} = require('../controllers/fixtureController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');

const router = express.Router();

// Public routes
router.get('/', getFixtures);
router.get('/:id', getFixture);
router.get('/:id/summary', getMatchSummary);

// Protected routes
router.post(
  '/',
  protect,
  requirePermission('fixture:create'),
  auditLog('fixture_created', 'fixture'),
  createFixture
);

router.put(
  '/:id',
  protect,
  requirePermission('fixture:update'),
  auditLog('fixture_updated', 'fixture'),
  updateFixture
);

router.delete(
  '/:id',
  protect,
  requirePermission('fixture:delete'),
  auditLog('fixture_deleted', 'fixture'),
  deleteFixture
);

router.put(
  '/:id/reschedule',
  protect,
  requirePermission('fixture:update'),
  auditLog('fixture_rescheduled', 'fixture'),
  require('../controllers/fixtureGeneratorController').rescheduleFixture
);

// Match result management
const {
  enterResult,
  updateStatistics,
  addMatchEvent,
  updateMatchEvent,
  deleteMatchEvent,
  verifyResult,
  getMatchTimeline
} = require('../controllers/matchResultController');

router.post(
  '/:id/result',
  protect,
  requirePermission('result:enter'),
  auditLog('result_entered', 'fixture'),
  enterResult
);

router.put(
  '/:id/statistics',
  protect,
  requirePermission('result:enter'),
  updateStatistics
);

router.post(
  '/:id/events',
  protect,
  requirePermission('event:add'),
  addMatchEvent
);

router.put(
  '/:id/events/:eventId',
  protect,
  requirePermission('event:update'),
  updateMatchEvent
);

router.delete(
  '/:id/events/:eventId',
  protect,
  requirePermission('event:delete'),
  deleteMatchEvent
);

router.put(
  '/:id/verify',
  protect,
  requirePermission('result:verify'),
  auditLog('result_verified', 'fixture'),
  verifyResult
);

router.get('/:id/timeline', getMatchTimeline);

module.exports = router;
