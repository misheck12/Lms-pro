const express = require('express');
const {
  getRoles,
  getRolePermissions,
  assignGlobalRole,
  assignLeagueRole,
  revokeLeagueRole,
  getUsersByRole,
  getMyPermissions
} = require('../controllers/roleController');
const { protect } = require('../middleware/auth');
const { requirePermission, requireRole } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');
const { ROLES } = require('../constants/roles');

const router = express.Router();

// Get all roles (LEAGUE_MANAGER+)
router.get(
  '/',
  protect,
  requireRole(ROLES.LEAGUE_MANAGER),
  getRoles
);

// Get role permissions (LEAGUE_MANAGER+)
router.get(
  '/:roleValue/permissions',
  protect,
  requireRole(ROLES.LEAGUE_MANAGER),
  getRolePermissions
);

// Get users by role (LEAGUE_ADMIN+)
router.get(
  '/:roleValue/users',
  protect,
  requirePermission('user:read:all'),
  getUsersByRole
);

// Get my permissions (any authenticated user)
router.get(
  '/my-permissions',
  protect,
  getMyPermissions
);

// Assign global role (LEAGUE_ADMIN+)
router.post(
  '/assign',
  protect,
  requirePermission('role:assign'),
  auditLog('role_changed', 'user'),
  assignGlobalRole
);

// Assign league-specific role (LEAGUE_ADMIN+)
router.post(
  '/assign-league',
  protect,
  requirePermission('role:assign'),
  auditLog('role_changed', 'user'),
  assignLeagueRole
);

// Revoke league-specific role (LEAGUE_ADMIN+)
router.delete(
  '/revoke-league',
  protect,
  requirePermission('role:revoke'),
  auditLog('role_changed', 'user'),
  revokeLeagueRole
);

module.exports = router;
