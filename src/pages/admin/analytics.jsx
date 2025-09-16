import React, { useState, useEffect } from 'react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Users,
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

function StatCard({ title, value, change, icon: Icon, color = "text-blue-600" }) {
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
        <Icon className={`h-8 w-8 ${color.replace('text-', 'text-').replace('-600', '-400')}`} />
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
      
      <div className="space-y-3">
        {Object.entries(data).map(([key, value], index) => {
          const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
          const colorClass = colors[index % colors.length];
          
          return (
            <div key={key} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${colorClass}`}></div>
                <span className="text-sm capitalize">{key.replace('_', ' ')}</span>
              </div>
              <div className="text-right">
                <span className="font-medium">{value}</span>
                <span className="text-sm text-muted-foreground ml-2">({percentage}%)</span>
              </div>
            </div>
          );
        })}
      </div>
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
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('last_month');
  const [overviewStats, setOverviewStats] = useState({});
  const [orderAnalytics, setOrderAnalytics] = useState({});
  const [userAnalytics, setUserAnalytics] = useState({});
  const [productAnalytics, setProductAnalytics] = useState({});

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      const [overview, orders, users, products] = await Promise.all([
        analyticsService.getOverview(),
        analyticsService.getOrderAnalytics(),
        analyticsService.getUserAnalytics(),
        analyticsService.getProductAnalytics()
      ]);

      if (overview.success) setOverviewStats(overview.data);
      if (orders.success) setOrderAnalytics(orders.data);
      if (users.success) setUserAnalytics(users.data);
      if (products.success) setProductAnalytics(products.data);
      
    } catch {
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  if (loading) {
    return (
      <SidebarLayout role="admin" title="Analytics" subtitle="System insights and reports">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </SidebarLayout>
    );
  }

  const statusColors = ['bg-yellow-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-indigo-500', 'bg-green-500', 'bg-red-500'];
  const roleColors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500'];
  const categoryColors = ['bg-green-500', 'bg-orange-500', 'bg-blue-500', 'bg-yellow-500', 'bg-purple-500'];

  return (
    <SidebarLayout role="admin" title="Analytics" subtitle="System insights and reports">
      <div className="space-y-6">
        {/* Controls */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">System Analytics</h2>
            <p className="text-muted-foreground">Overview of system performance and metrics</p>
          </div>
          
          <div className="flex gap-2">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-40">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last_week">Last Week</SelectItem>
                <SelectItem value="last_month">Last Month</SelectItem>
                <SelectItem value="last_quarter">Last Quarter</SelectItem>
                <SelectItem value="last_year">Last Year</SelectItem>
              </SelectContent>
            </Select>
            
            <Button onClick={loadAnalytics} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={overviewStats.totalUsers?.toLocaleString()}
            change={overviewStats.userGrowth || 0}
            icon={Users}
            color="text-blue-600"
          />
          
          <StatCard
            title="Total Products"
            value={overviewStats.totalProducts?.toLocaleString()}
            change={overviewStats.productGrowth || 0}
            icon={Package}
            color="text-green-600"
          />
          
          <StatCard
            title="Total Orders"
            value={overviewStats.totalOrders?.toLocaleString()}
            change={overviewStats.orderGrowth || 0}
            icon={ShoppingBag}
            color="text-orange-600"
          />
          
          <StatCard
            title="Total Revenue"
            value={formatPrice(overviewStats.totalRevenue)}
            change={overviewStats.revenueGrowth || 0}
            icon={DollarSign}
            color="text-purple-600"
          />
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-5 w-5 text-blue-500" />
              <span className="font-medium">Active Users</span>
            </div>
            <p className="text-2xl font-bold text-blue-600">{overviewStats.activeUsers}</p>
            <p className="text-sm text-muted-foreground">Currently online</p>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="font-medium">Completed Orders</span>
            </div>
            <p className="text-2xl font-bold text-green-600">{overviewStats.completedOrders}</p>
            <p className="text-sm text-muted-foreground">Successfully delivered</p>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-5 w-5 text-orange-500" />
              <span className="font-medium">Pending Orders</span>
            </div>
            <p className="text-2xl font-bold text-orange-600">{overviewStats.pendingOrders}</p>
            <p className="text-sm text-muted-foreground">Awaiting processing</p>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <span className="font-medium">Avg Rating</span>
            </div>
            <p className="text-2xl font-bold text-yellow-600">{productAnalytics.avgRating}</p>
            <p className="text-sm text-muted-foreground">Product rating</p>
          </Card>
        </div>

        {/* Distribution Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <DistributionCard
            title="Order Status Distribution"
            data={orderAnalytics.statusDistribution || {}}
            colors={statusColors}
            icon={ShoppingBag}
          />
          
          <DistributionCard
            title="User Role Distribution"
            data={userAnalytics.roleDistribution || {}}
            colors={roleColors}
            icon={Users}
          />
          
          <DistributionCard
            title="Product Category Distribution"
            data={productAnalytics.categoryDistribution || {}}
            colors={categoryColors}
            icon={Package}
          />
        </div>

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
                  {formatPrice(orderAnalytics.avgOrderValue)}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Average Delivery Time</span>
                <span className="font-bold">{orderAnalytics.avgDeliveryTime} days</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">User Retention Rate</span>
                <span className="font-bold text-blue-600">{userAnalytics.retentionRate}%</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Active User Rate</span>
                <span className="font-bold text-purple-600">{userAnalytics.activeUserRate}%</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Out of Stock Products</span>
                <Badge variant="destructive">{productAnalytics.outOfStockCount}</Badge>
              </div>
            </div>
          </Card>

          <TopProductsCard products={productAnalytics.topProducts || []} />
        </div>

        {/* System Health */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="h-5 w-5 text-muted-foreground" />
            <h3 className="text-lg font-semibold">System Health Status</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">Database Performance</span>
              <Badge className="bg-green-100 text-green-800">Excellent</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">API Response Time</span>
              <Badge className="bg-green-100 text-green-800">Fast</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">System Uptime</span>
              <Badge className="bg-green-100 text-green-800">99.9%</Badge>
            </div>
          </div>
        </Card>
      </div>
    </SidebarLayout>
  );
}