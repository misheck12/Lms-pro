const express = require('express');
const {
  calculatePromotionRelegation,
  confirmMovements,
  getMovementHistory,
  getTeamMovementHistory
} = require('../controllers/promotionRelegationController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');

const router = express.Router();

// Public routes
router.get('/season/:seasonId', getMovementHistory);
router.get('/team/:teamId', getTeamMovementHistory);

// Protected routes - League Admin and above
router.post(
  '/calculate',
  protect,
  requirePermission('league:manage'),
  auditLog('promotion_relegation_calculated', 'season'),
  calculatePromotionRelegation
);

// Protected routes - Super Admin only
router.post(
  '/confirm',
  protect,
  requirePermission('league:manage'),
  auditLog('promotion_relegation_confirmed', 'season'),
  confirmMovements
);

module.exports = router;
