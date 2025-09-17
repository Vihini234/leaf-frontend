import React, { useState, useEffect, useCallback } from 'react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Package,
  ShoppingBag,
  DollarSign,
  RefreshCw,
  Calendar,
  Star,
  Truck,
  AlertCircle,
  CheckCircle,
  Clock,
  Target
} from 'lucide-react';
import { useCurrency } from '@/lib/currency';
import { analyticsService } from '@/lib/services';
import { useAuth } from '@/lib/hooks/useAuth';

function StatCard({ title, value, change, color = "text-blue-600" }) {
  const isPositive = change > 0;
  
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className={`text-3xl font-bold ${color}`}>{value}</p>
          <div className="flex items-center gap-1 mt-1">
            {isPositive ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
            <span className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {Math.abs(change)}% from last month
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

function DistributionCard({ title, data, colors, icon: Icon }) {
  const total = Object.values(data).reduce((sum, value) => sum + value, 0);
  
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      
      {total === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>No data available</p>
          <p className="text-xs mt-1">Check backend connection and authentication</p>
        </div>
      ) : (
        <div className="space-y-3">
          {Object.entries(data).map(([key, value], index) => {
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            const colorClass = colors[index % colors.length];
            
            return (
              <div key={key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${colorClass}`}></div>
                  <span className="text-sm capitalize">{key.replace(/_/g, ' ')}</span>
                </div>
                <div className="text-right">
                  <span className="font-medium">{value}</span>
                  <span className="text-sm text-muted-foreground ml-2">({percentage}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

function TopProductsCard({ products }) {
  const { formatPrice } = useCurrency();
  
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Star className="h-5 w-5 text-muted-foreground" />
        <h3 className="text-lg font-semibold">Top Products</h3>
      </div>
      
      <div className="space-y-3">
        {products.map((product, index) => (
          <div key={product.name} className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-primary">#{index + 1}</span>
              </div>
              <div>
                <h4 className="font-medium">{product.name}</h4>
                <p className="text-sm text-muted-foreground">{product.orders} orders</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-medium text-green-600">{formatPrice(product.revenue)}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function AdminAnalytics() {
  const { formatPrice } = useCurrency();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');
  const [analyticsData, setAnalyticsData] = useState({
    orders: {}
  });

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      
      // Get real data from backend
      const data = await analyticsService.getTimeBasedAnalytics(period);
      setAnalyticsData(data);
      
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Authentication required. Please log in again.');
      } else if (error.response?.status === 403) {
        toast.error('Admin access required for analytics');
      } else {
        toast.error(`Failed to load analytics data: ${error.response?.data?.message || error.message}`);
      }
      // Set empty data to avoid rendering errors
      setAnalyticsData({
        orders: {}
      });
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    loadAnalytics();
  }, [period, loadAnalytics]);

  // Calculate changes/trends based on time period
  const calculateChange = (current, previous) => {
    if (!previous || previous === 0) return 0;
    return parseFloat(((current - previous) / previous * 100).toFixed(1));
  };

  // Get period stats for trending
  const getPeriodStats = () => {
    const orders = analyticsData.orders || {};
    
    if (period === 'week' && orders.weekly_stats) {
      const current = orders.weekly_stats[3] || { orders_count: 0, revenue: 0 };
      const previous = orders.weekly_stats[2] || { orders_count: 0, revenue: 0 };
      return { current, previous };
    } else if (period === 'month' && orders.monthly_stats) {
      const current = orders.monthly_stats[5] || { orders_count: 0, revenue: 0 };
      const previous = orders.monthly_stats[4] || { orders_count: 0, revenue: 0 };
      return { current, previous };
    } else if (period === 'year' && orders.yearly_stats) {
      const current = orders.yearly_stats[2] || { orders_count: 0, revenue: 0 };
      const previous = orders.yearly_stats[1] || { orders_count: 0, revenue: 0 };
      return { current, previous };
    }
    
    return { current: { orders_count: 0, revenue: 0 }, previous: { orders_count: 0, revenue: 0 } };
  };

  const { current: currentPeriod, previous: previousPeriod } = getPeriodStats();
  const orderChange = calculateChange(currentPeriod.orders_count, previousPeriod.orders_count);
  const revenueChange = calculateChange(currentPeriod.revenue, previousPeriod.revenue);

  // Check if user is authenticated and is admin
  if (!user) {
    return (
      <SidebarLayout role="admin" title="Analytics" subtitle="System insights and reports">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-lg font-semibold mb-2">Authentication Required</p>
            <p className="text-muted-foreground">Please log in to access analytics.</p>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  // Check if user is admin (role === 'admin' or role_id === 1)
  const isAdmin = user.role === 'admin' || user.role_id === 1;
  
  if (!isAdmin) {
    return (
      <SidebarLayout role="admin" title="Analytics" subtitle="System insights and reports">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-orange-500 mx-auto mb-4" />
            <p className="text-lg font-semibold mb-2">Admin Access Required</p>
            <p className="text-muted-foreground">You need admin privileges to view analytics.</p>
            <p className="text-sm text-muted-foreground mt-2">Current role: {user.role || `role_id: ${user.role_id}`}</p>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  if (loading) {
    return (
      <SidebarLayout role="admin" title="Analytics" subtitle="System insights and reports">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  const orders = analyticsData.orders || {};

  const statusData = {
    pending: orders.pending_orders || 0,
    ready_for_pickup: orders.ready_orders || 0,
    assigned: orders.assigned_orders || 0,
    in_transit: (orders.picked_up_orders || 0) + (orders.in_transit_orders || 0),
    delivered: orders.delivered_orders || 0,
    cancelled: orders.cancelled_orders || 0
  };
  
  const statusColors = ['bg-yellow-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-indigo-500', 'bg-green-500', 'bg-red-500'];

  const headerActions = (
    <>
      <Select value={period} onValueChange={setPeriod}>
        <SelectTrigger className="w-32">
          <Calendar className="h-4 w-4 mr-2" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="week">Weekly</SelectItem>
          <SelectItem value="month">Monthly</SelectItem>
          <SelectItem value="year">Yearly</SelectItem>
        </SelectContent>
      </Select>
      <Button variant="outline" size="icon" onClick={loadAnalytics}>
        <RefreshCw className="h-4 w-4" />
      </Button>
    </>
  );

  return (
    <SidebarLayout 
      role="admin" 
      title="Analytics" 
      subtitle="System insights and reports"
      actions={headerActions}
    >
      <div className="space-y-6">

        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Orders"
            value={orders.total_orders || 0}
            change={orderChange}
            icon={ShoppingBag}
            color="text-blue-600"
          />
          <StatCard
            title="Total Revenue"
            value={formatPrice(orders.total_revenue || 0)}
            change={revenueChange}
            icon={DollarSign}
            color="text-green-600"
          />
          <StatCard
            title="Average Order"
            value={formatPrice(orders.average_order_value || 0)}
            change={2.1}
            icon={Target}
            color="text-orange-600"
          />
          <StatCard
            title="Delivered Orders"
            value={orders.delivered_orders || 0}
            change={1.2}
            icon={CheckCircle}
            color="text-green-600"
          />
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-5 w-5 text-orange-500" />
              <span className="font-medium">Pending Orders</span>
            </div>
            <p className="text-2xl font-bold text-orange-600">{orders.pending_orders || 0}</p>
            <p className="text-sm text-muted-foreground">Awaiting processing</p>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="font-medium">Delivered Orders</span>
            </div>
            <p className="text-2xl font-bold text-green-600">{orders.delivered_orders || 0}</p>
            <p className="text-sm text-muted-foreground">Successfully delivered</p>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Package className="h-5 w-5 text-blue-500" />
              <span className="font-medium">Assigned Orders</span>
            </div>
            <p className="text-2xl font-bold text-blue-600">{orders.assigned_orders || 0}</p>
            <p className="text-sm text-muted-foreground">Assigned to agents</p>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Truck className="h-5 w-5 text-yellow-500" />
              <span className="font-medium">In Transit</span>
            </div>
            <p className="text-2xl font-bold text-yellow-600">
              {(orders.picked_up_orders || 0) + (orders.in_transit_orders || 0)}
            </p>
            <p className="text-sm text-muted-foreground">Being delivered</p>
          </Card>
        </div>

        {/* Distribution Charts */}
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
          {/* Order Status Distribution */}
          <DistributionCard
            title="Order Status Distribution"
            data={statusData}
            colors={statusColors}
            icon={Package}
          />
          
          {/* Order Performance Metrics */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Order Performance</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded">
                <span className="font-medium">Total Orders</span>
                <span className="text-2xl font-bold text-blue-600">{orders.total_orders || 0}</span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded">
                <span className="font-medium">Total Revenue</span>
                <span className="text-2xl font-bold text-green-600">{formatPrice(orders.total_revenue || 0)}</span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded">
                <span className="font-medium">Average Order Value</span>
                <span className="text-2xl font-bold text-purple-600">{formatPrice(orders.average_order_value || 0)}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Time Series Data */}
        {period === 'week' && orders.weekly_stats && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Weekly Performance
            </h3>
            <div className="space-y-3">
              {orders.weekly_stats.map((week, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded">
                  <span className="font-medium">{week.period}</span>
                  <div className="flex gap-4">
                    <span className="text-sm text-muted-foreground">
                      {week.orders_count} orders
                    </span>
                    <span className="font-medium text-green-600">
                      {formatPrice(week.revenue)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {period === 'month' && orders.monthly_stats && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Monthly Performance
            </h3>
            <div className="space-y-3">
              {orders.monthly_stats.map((month, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded">
                  <span className="font-medium">{month.period}</span>
                  <div className="flex gap-4">
                    <span className="text-sm text-muted-foreground">
                      {month.orders_count} orders
                    </span>
                    <span className="font-medium text-green-600">
                      {formatPrice(month.revenue)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {period === 'year' && orders.yearly_stats && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Yearly Performance
            </h3>
            <div className="space-y-3">
              {orders.yearly_stats.map((year, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded">
                  <span className="font-medium">{year.period}</span>
                  <div className="flex gap-4">
                    <span className="text-sm text-muted-foreground">
                      {year.orders_count} orders
                    </span>
                    <span className="font-medium text-green-600">
                      {formatPrice(year.revenue)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Key Performance Metrics</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Average Order Value</span>
                <span className="font-bold text-green-600">
                  {formatPrice(orders.average_order_value || 0)}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Order Success Rate</span>
                <span className="font-bold text-green-600">
                  {orders.total_orders > 0 
                    ? ((orders.delivered_orders / orders.total_orders) * 100).toFixed(1)
                    : 0
                  }%
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Cancellation Rate</span>
                <span className="font-bold text-red-600">
                  {orders.total_orders > 0 
                    ? ((orders.cancelled_orders / orders.total_orders) * 100).toFixed(1)
                    : 0
                  }%
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Average Order Value</span>
                <span className="font-bold text-blue-600">
                  {orders.total_orders > 0 
                    ? `Rs. ${(orders.total_value / orders.total_orders).toFixed(2)}`
                    : 'Rs. 0.00'
                  }
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Monthly Growth</span>
                <Badge variant="secondary">
                  {orders.delivered_orders && orders.total_orders
                    ? `${((orders.delivered_orders / orders.total_orders) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </Badge>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Recent Activity</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Ready for pickup:</span>
                <Badge variant="secondary">{orders.ready_orders || 0}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Assigned to agents:</span>
                <Badge variant="secondary">{orders.assigned_orders || 0}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Picked up:</span>
                <Badge variant="secondary">{orders.picked_up_orders || 0}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Delivered today:</span>
                <span className="font-medium">{orders.delivered_orders || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Order completion rate:</span>
                <span className="font-medium">
                  {orders.total_orders > 0 
                    ? `${((orders.delivered_orders / orders.total_orders) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* System Health */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="h-5 w-5 text-muted-foreground" />
            <h3 className="text-lg font-semibold">System Health Status</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">Total Orders Processed</span>
              <Badge className="bg-blue-100 text-blue-800">{orders.total_orders || 0}</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">Revenue Generated</span>
              <Badge className="bg-green-100 text-green-800">{formatPrice(orders.total_revenue || 0)}</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">Order Completion Rate</span>
              <Badge className="bg-purple-100 text-purple-800">
                {orders.total_orders > 0 
                  ? `${((orders.delivered_orders / orders.total_orders) * 100).toFixed(1)}%`
                  : '0%'
                }
              </Badge>
            </div>
          </div>
        </Card>
      </div>
    </SidebarLayout>
  );
}