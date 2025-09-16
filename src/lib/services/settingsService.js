import api from '@/lib/api';

// Settings service for system configuration
export const settingsService = {
  // Get all system settings - GET /api/admin/settings
  getAllSettings: async () => {
    const response = await api.get('/admin/settings');
    return response.data;
  },

  // Update system settings - PUT /api/admin/settings
  updateSettings: async (settings) => {
    const response = await api.put('/admin/settings', settings);
    return response.data;
  },

  // Get general settings - GET /api/admin/settings/general
  getGeneralSettings: async () => {
    const response = await api.get('/admin/settings/general');
    return response.data;
  },

  // Update general settings - PUT /api/admin/settings/general
  updateGeneralSettings: async (settings) => {
    const response = await api.put('/admin/settings/general', settings);
    return response.data;
  },

  // Get notification settings - GET /api/admin/settings/notifications
  getNotificationSettings: async () => {
    const response = await api.get('/admin/settings/notifications');
    return response.data;
  },

  // Update notification settings - PUT /api/admin/settings/notifications
  updateNotificationSettings: async (settings) => {
    const response = await api.put('/admin/settings/notifications', settings);
    return response.data;
  },

  // Get delivery settings - GET /api/admin/settings/delivery
  getDeliverySettings: async () => {
    const response = await api.get('/admin/settings/delivery');
    return response.data;
  },

  // Update delivery settings - PUT /api/admin/settings/delivery
  updateDeliverySettings: async (settings) => {
    const response = await api.put('/admin/settings/delivery', settings);
    return response.data;
  },

  // Get payment settings - GET /api/admin/settings/payment
  getPaymentSettings: async () => {
    const response = await api.get('/admin/settings/payment');
    return response.data;
  },

  // Update payment settings - PUT /api/admin/settings/payment
  updatePaymentSettings: async (settings) => {
    const response = await api.put('/admin/settings/payment', settings);
    return response.data;
  },

  // Get system settings - GET /api/admin/settings/system
  getSystemSettings: async () => {
    const response = await api.get('/admin/settings/system');
    return response.data;
  },

  // Update system settings - PUT /api/admin/settings/system
  updateSystemSettings: async (settings) => {
    const response = await api.put('/admin/settings/system', settings);
    return response.data;
  },

  // Get system status - GET /api/admin/system/status
  getSystemStatus: async () => {
    const response = await api.get('/admin/system/status');
    return response.data;
  },

  // Get system logs - GET /api/admin/system/logs
  getSystemLogs: async (filters = {}) => {
    const response = await api.get('/admin/system/logs', { params: filters });
    return response.data;
  },

  // Clear system cache - POST /api/admin/system/cache/clear
  clearCache: async () => {
    const response = await api.post('/admin/system/cache/clear');
    return response.data;
  },

  // Run system maintenance - POST /api/admin/system/maintenance
  runMaintenance: async (type = 'full') => {
    const response = await api.post('/admin/system/maintenance', { type });
    return response.data;
  },

  // Backup system data - POST /api/admin/system/backup
  createBackup: async () => {
    const response = await api.post('/admin/system/backup');
    return response.data;
  },

  // Get backup list - GET /api/admin/system/backups
  getBackups: async () => {
    const response = await api.get('/admin/system/backups');
    return response.data;
  },

  // Restore from backup - POST /api/admin/system/restore
  restoreBackup: async (backupId) => {
    const response = await api.post('/admin/system/restore', { backup_id: backupId });
    return response.data;
  },

  // Test email configuration - POST /api/admin/settings/test-email
  testEmailConfig: async (email) => {
    const response = await api.post('/admin/settings/test-email', { email });
    return response.data;
  },

  // Test SMS configuration - POST /api/admin/settings/test-sms
  testSMSConfig: async (phone) => {
    const response = await api.post('/admin/settings/test-sms', { phone });
    return response.data;
  },

  // Test payment gateway - POST /api/admin/settings/test-payment
  testPaymentGateway: async (gateway) => {
    const response = await api.post('/admin/settings/test-payment', { gateway });
    return response.data;
  },

  // Get platform configuration - GET /api/admin/settings/platform
  getPlatformConfig: async () => {
    const response = await api.get('/admin/settings/platform');
    return response.data;
  },

  // Update platform configuration - PUT /api/admin/settings/platform
  updatePlatformConfig: async (config) => {
    const response = await api.put('/admin/settings/platform', config);
    return response.data;
  },

  // Get feature flags - GET /api/admin/settings/features
  getFeatureFlags: async () => {
    const response = await api.get('/admin/settings/features');
    return response.data;
  },

  // Update feature flags - PUT /api/admin/settings/features
  updateFeatureFlags: async (flags) => {
    const response = await api.put('/admin/settings/features', flags);
    return response.data;
  },
};

export default settingsService;