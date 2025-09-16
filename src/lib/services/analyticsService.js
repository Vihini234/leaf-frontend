import api from '@/lib/api';

// Analytics service for admin dashboard
export const analyticsService = {
  // Get dashboard overview statistics - GET /api/admin/analytics/overview
  getOverview: async () => {
    const response = await api.get('/admin/analytics/overview');
    return response.data;
  },

  // Get user analytics - GET /api/admin/analytics/users
  getUserAnalytics: async (period = '30d') => {
    const response = await api.get('/admin/analytics/users', { params: { period } });
    return response.data;
  },

  // Get order analytics - GET /api/admin/analytics/orders  
  getOrderAnalytics: async (period = '30d') => {
    const response = await api.get('/admin/analytics/orders', { params: { period } });
    return response.data;
  },

  // Get product analytics - GET /api/admin/analytics/products
  getProductAnalytics: async (period = '30d') => {
    const response = await api.get('/admin/analytics/products', { params: { period } });
    return response.data;
  },

  // Get revenue analytics - GET /api/admin/analytics/revenue
  getRevenueAnalytics: async (period = '30d') => {
    const response = await api.get('/admin/analytics/revenue', { params: { period } });
    return response.data;
  },

  // Get delivery analytics - GET /api/admin/analytics/delivery
  getDeliveryAnalytics: async (period = '30d') => {
    const response = await api.get('/admin/analytics/delivery', { params: { period } });
    return response.data;
  },

  // Get farmer analytics - GET /api/admin/analytics/farmers
  getFarmerAnalytics: async (period = '30d') => {
    const response = await api.get('/admin/analytics/farmers', { params: { period } });
    return response.data;
  },

  // Get system performance metrics - GET /api/admin/analytics/performance
  getPerformanceMetrics: async (period = '30d') => {
    const response = await api.get('/admin/analytics/performance', { params: { period } });
    return response.data;
  },

  // Get top products - GET /api/admin/analytics/top-products
  getTopProducts: async (limit = 10, period = '30d') => {
    const response = await api.get('/admin/analytics/top-products', { 
      params: { limit, period } 
    });
    return response.data;
  },

  // Get top farmers - GET /api/admin/analytics/top-farmers
  getTopFarmers: async (limit = 10, period = '30d') => {
    const response = await api.get('/admin/analytics/top-farmers', { 
      params: { limit, period } 
    });
    return response.data;
  },

  // Get geographic distribution - GET /api/admin/analytics/geographic
  getGeographicDistribution: async (period = '30d') => {
    const response = await api.get('/admin/analytics/geographic', { params: { period } });
    return response.data;
  },

  // Get growth metrics - GET /api/admin/analytics/growth
  getGrowthMetrics: async (period = '30d') => {
    const response = await api.get('/admin/analytics/growth', { params: { period } });
    return response.data;
  },

  // Generate analytics report - POST /api/admin/analytics/report
  generateReport: async (reportType, filters = {}) => {
    const response = await api.post('/admin/analytics/report', {
      type: reportType,
      filters
    });
    return response.data;
  },

  // Export analytics data - GET /api/admin/analytics/export
  exportData: async (type, period = '30d', format = 'csv') => {
    const response = await api.get('/admin/analytics/export', {
      params: { type, period, format },
      responseType: 'blob'
    });
    return response.data;
  },

  // Get real-time metrics - GET /api/admin/analytics/realtime
  getRealTimeMetrics: async () => {
    const response = await api.get('/admin/analytics/realtime');
    return response.data;
  },

  // Get conversion metrics - GET /api/admin/analytics/conversion
  getConversionMetrics: async (period = '30d') => {
    const response = await api.get('/admin/analytics/conversion', { params: { period } });
    return response.data;
  },
};

export default analyticsService;