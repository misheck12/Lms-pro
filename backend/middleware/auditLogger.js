const AuditLog = require('../models/AuditLog');

/**
 * Middleware to automatically log actions
 */
exports.auditLog = (action, entityType) => {
  return async (req, res, next) => {
    // Store original send function
    const originalSend = res.send;
    
    // Override send function
    res.send = function(data) {
      // Only log successful operations (2xx status codes)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const logData = {
          user: req.user?._id,
          action,
          entityType,
          entityId: req.params.id || req.body._id,
          description: `${action} performed by ${req.user?.name || 'Unknown'}`,
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.get('user-agent'),
          status: 'success',
          metadata: {
            method: req.method,
            path: req.path,
            params: req.params,
            query: req.query
          }
        };
        
        // Don't wait for audit log to complete
        AuditLog.logAction(logData).catch(err => 
          console.error('Audit log error:', err)
        );
      }
      
      // Call original send
      originalSend.call(this, data);
    };
    
    next();
  };
};

/**
 * Manual audit logging function
 */
exports.logAction = async (req, action, entityType, entityId, description, changes = null) => {
  try {
    await AuditLog.logAction({
      user: req.user?._id,
      action,
      entityType,
      entityId,
      description,
      changes,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('user-agent'),
      status: 'success'
    });
  } catch (error) {
    console.error('Failed to log action:', error);
  }
};
