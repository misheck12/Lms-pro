const express = require('express');
const {
  getStandings,
  recalculateStandings,
  getTeamStanding
} = require('../controllers/standingController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');

const router = express.Router({ mergeParams: true });

// Public routes
router.get('/', getStandings);

// Protected routes
router.post(
  '/recalculate',
  protect,
  requirePermission('standing:recalculate'),
  recalculateStandings
);

module.exports = router;
