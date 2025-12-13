const express = require('express');
const {
  getSystemMetrics,
  getSystemHealth,
  getAllUsers,
  updateUserRole,
  toggleUserActive,
  deleteUser,
  getAuditLogs,
  getGlobalSettings,
  updateGlobalSettings,
  getBackupInfo,
  createBackup,
  getApiKeys,
  createApiKey,
  revokeApiKey
} = require('../controllers/superadminController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');
const { ROLES } = require('../constants/roles');

const router = express.Router();

// All routes require SUPERADMIN role
router.use(protect);
router.use(requireRole(ROLES.SUPERADMIN));

// System metrics and health
router.get('/metrics', getSystemMetrics);
router.get('/health', getSystemHealth);

// User management
router.get('/users', getAllUsers);
router.put('/users/:id/role', auditLog('role_updated', 'user'), updateUserRole);
router.put('/users/:id/toggle-active', auditLog('user_status_changed', 'user'), toggleUserActive);
router.delete('/users/:id', auditLog('user_deleted', 'user'), deleteUser);

// Audit logs
router.get('/audit-logs', getAuditLogs);

// Global settings
router.get('/settings', getGlobalSettings);
router.put('/settings', auditLog('settings_updated', 'system'), updateGlobalSettings);

// Backup and restore
router.get('/backup/info', getBackupInfo);
router.post('/backup/create', auditLog('backup_created', 'system'), createBackup);

// API key management
router.get('/api-keys', getApiKeys);
router.post('/api-keys', auditLog('api_key_created', 'system'), createApiKey);
router.delete('/api-keys/:id', auditLog('api_key_revoked', 'system'), revokeApiKey);

module.exports = router;
