import api from '@/lib/api';

// Analytics service for admin dashboard - connects to real backend endpoints
export const analyticsService = {
  // Get order statistics with time-based data - GET /api/admin/orders/stats
  getOrderStats: async () => {
    console.log('🔥 getOrderStats: Making API call to /admin/orders/stats');
    const response = await api.get('/admin/orders/stats');
    console.log('🔥 getOrderStats: Success - Response data:', response.data);
    return response.data;
  },

  // Get overall dashboard overview with order stats only
  getOverview: async () => {
    try {
      const orderStats = await analyticsService.getOrderStats();
      return {
        orders: orderStats?.data || {}
      };
    } catch (error) {
      console.error('Error fetching overview:', error);
      throw error;
    }
  },

  // Get time-filtered analytics for different periods (orders only)
  getTimeBasedAnalytics: async (period = 'month') => {
    console.log('🚀 Starting getTimeBasedAnalytics for period:', period);
    
    // Initialize results with empty defaults
    let orderStats = { data: {} };
    
    // Get order stats - this is the main data we need
    try {
      console.log('📞 Calling getOrderStats...');
      orderStats = await analyticsService.getOrderStats();
      console.log('📦 Raw order stats response:', orderStats);
      console.log('📦 Order stats data:', orderStats?.data);
    } catch (error) {
      console.error('❌ Order stats failed:', error);
      console.error('❌ Continuing with empty order data...');
      // Continue with empty data instead of failing entirely
    }
    
    const processedOrders = processOrderStatsByPeriod(orderStats?.data || {}, period);
    console.log('⚙️ Processed orders after period processing:', processedOrders);
    
    const result = {
      period,
      orders: processedOrders
    };
    
    console.log('✅ Final analytics result:', result);
    return result;
  }
};

// Helper function to process daily stats into different time periods
function processOrderStatsByPeriod(orderStats, period) {
  console.log('🔄 processOrderStatsByPeriod called with:', { orderStats, period });
  
  const dailyStats = orderStats.daily_stats || [];
  console.log('📅 Daily stats extracted:', dailyStats);
  
  if (period === 'week') {
    console.log('📊 Processing weekly stats...');
    const result = processWeeklyStats(dailyStats, orderStats);
    console.log('📊 Weekly result:', result);
    return result;
  } else if (period === 'month') {
    console.log('📊 Processing monthly stats...');
    const result = processMonthlyStats(dailyStats, orderStats);
    console.log('📊 Monthly result:', result);
    return result;
  } else if (period === 'year') {
    console.log('📊 Processing yearly stats...');
    const result = processYearlyStats(dailyStats, orderStats);
    console.log('📊 Yearly result:', result);
    return result;
  }
  
  console.log('📊 No period processing, returning original orderStats:', orderStats);
  return orderStats;
}

function processWeeklyStats(dailyStats, orderStats) {
  // Group daily stats by week (last 4 weeks)
  const weeklyData = [];
  const now = new Date();
  
  for (let i = 3; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (i * 7));
    weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Start of week (Sunday)
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6); // End of week (Saturday)
    
    const weekStats = dailyStats.filter(day => {
      const dayDate = new Date(day.order_date);
      return dayDate >= weekStart && dayDate <= weekEnd;
    });
    
    const weekTotal = weekStats.reduce((sum, day) => sum + parseInt(day.orders_count), 0);
    const weekRevenue = weekStats.reduce((sum, day) => sum + parseFloat(day.daily_revenue || 0), 0);
    
    weeklyData.push({
      period: `Week ${i === 0 ? 'Current' : i === 1 ? 'Last' : `${i} weeks ago`}`,
      date: weekStart.toISOString().split('T')[0],
      orders_count: weekTotal,
      revenue: weekRevenue
    });
  }
  
  return { ...orderStats, weekly_stats: weeklyData };
}

function processMonthlyStats(dailyStats, orderStats) {
  // Group daily stats by month (last 6 months)
  const monthlyData = [];
  const now = new Date();
  
  for (let i = 5; i >= 0; i--) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    
    const monthStats = dailyStats.filter(day => {
      const dayDate = new Date(day.order_date);
      return dayDate >= monthStart && dayDate <= monthEnd;
    });
    
    const monthTotal = monthStats.reduce((sum, day) => sum + parseInt(day.orders_count), 0);
    const monthRevenue = monthStats.reduce((sum, day) => sum + parseFloat(day.daily_revenue || 0), 0);
    
    monthlyData.push({
      period: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      date: monthStart.toISOString().split('T')[0],
      orders_count: monthTotal,
      revenue: monthRevenue
    });
  }
  
  return { ...orderStats, monthly_stats: monthlyData };
}

function processYearlyStats(dailyStats, orderStats) {
  // Group daily stats by year (last 3 years)
  const yearlyData = [];
  const now = new Date();
  
  for (let i = 2; i >= 0; i--) {
    const yearStart = new Date(now.getFullYear() - i, 0, 1);
    const yearEnd = new Date(now.getFullYear() - i, 11, 31);
    
    const yearStats = dailyStats.filter(day => {
      const dayDate = new Date(day.order_date);
      return dayDate >= yearStart && dayDate <= yearEnd;
    });
    
    const yearTotal = yearStats.reduce((sum, day) => sum + parseInt(day.orders_count), 0);
    const yearRevenue = yearStats.reduce((sum, day) => sum + parseFloat(day.daily_revenue || 0), 0);
    
    yearlyData.push({
      period: `${now.getFullYear() - i}`,
      date: yearStart.toISOString().split('T')[0],
      orders_count: yearTotal,
      revenue: yearRevenue
    });
  }
  
  return { ...orderStats, yearly_stats: yearlyData };
}

export default analyticsService;