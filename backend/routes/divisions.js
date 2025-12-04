const express = require('express');
const {
  getDivisions,
  getDivision,
  createDivision,
  updateDivision,
  deleteDivision,
  addTeamToDivision,
  removeTeamFromDivision
} = require('../controllers/divisionController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');

const router = express.Router({ mergeParams: true });

// Public routes
router.get('/', getDivisions);
router.get('/:id', getDivision);

// Protected routes
router.post(
  '/',
  protect,
  requirePermission('division:create'),
  auditLog('division_created', 'division'),
  createDivision
);

router.put(
  '/:id',
  protect,
  requirePermission('division:update'),
  auditLog('division_updated', 'division'),
  updateDivision
);

router.delete(
  '/:id',
  protect,
  requirePermission('division:delete'),
  auditLog('division_deleted', 'division'),
  deleteDivision
);

router.post(
  '/:id/teams',
  protect,
  requirePermission('team:create'),
  addTeamToDivision
);

router.delete(
  '/:id/teams/:teamId',
  protect,
  requirePermission('team:delete'),
  removeTeamFromDivision
);

// Fixture generation routes
const {
  generateFixtures,
  previewFixtures,
  deleteAllFixtures
} = require('../controllers/fixtureGeneratorController');

router.post(
  '/:divisionId/generate-fixtures',
  protect,
  requirePermission('fixture:create'),
  auditLog('fixtures_generated', 'division'),
  generateFixtures
);

router.post(
  '/:divisionId/preview-fixtures',
  protect,
  requirePermission('fixture:create'),
  previewFixtures
);

router.delete(
  '/:divisionId/fixtures',
  protect,
  requirePermission('fixture:delete'),
  auditLog('fixtures_deleted', 'division'),
  deleteAllFixtures
);

module.exports = router;
