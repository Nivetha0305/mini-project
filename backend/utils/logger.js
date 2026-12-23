const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ actor, action, module, details = '' }) => {
  try {
    await ActivityLog.create({
      actorId: actor?._id || null,
      actorName: actor?.customerName || 'System',
      actorRole: actor?.role || 'system',
      action,
      module,
      details,
    });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};

module.exports = { logActivity };
