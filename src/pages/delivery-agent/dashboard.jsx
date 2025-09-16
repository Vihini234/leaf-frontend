import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import orderService from '@/lib/services/orderService';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import SidebarLayout from '@/components/layouts/SidebarLayout';
import { 
  Truck, 
  CheckCircle, 
  Package, 
  AlertTriangle,
  Navigation,
  RefreshCw,
  ArrowRight,
  Clock,
  TrendingUp
} from 'lucide-react';

const StatCard = ({ title, value, subtitle, icon: Icon, color, bgColor }) => (
  <Card className="p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
        <p className={`text-3xl font-bold ${color}`}>{value}</p>
        <p className="text-sm text-gray-500">{subtitle}</p>
      </div>
      <Icon className={`h-8 w-8 ${bgColor}`} />
    </div>
  </Card>
);

const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'delivered':
      return 'bg-green-100 text-green-800';
    case 'out_for_delivery':
      return 'bg-purple-100 text-purple-800';
    case 'picked_up':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-blue-100 text-blue-800';
  }
};

export default function DeliveryAgentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    ready_for_pickup: 0,
    picked_up: 0,
    out_for_delivery: 0,
    delivered: 0,
    total: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    if (!user?.id) return;
    
    setLoading(true);
    setError(null);
    try {
      // Get orders assigned to this delivery agent
      const response = await orderService.getDeliveryAgentOrders(user.id);
      const ordersData = response.data || [];
      
      // Calculate stats
      const newStats = {
        ready_for_pickup: ordersData.filter(o => o.status === 'ready_for_pickup').length,
        picked_up: ordersData.filter(o => o.status === 'picked_up').length,
        out_for_delivery: ordersData.filter(o => o.status === 'out_for_delivery').length,
        delivered: ordersData.filter(o => o.status === 'delivered').length,
        total: ordersData.length
      };
      setStats(newStats);
      
      // Get recent orders (last 5)
      const recent = ordersData
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5);
      setRecentOrders(recent);
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) {
    return (
      <SidebarLayout role="delivery-agent" title="Dashboard" subtitle="Your delivery overview">
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1,2].map(i => (
              <div key={i} className="h-80 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            ))}
          </div>
        </div>
      </SidebarLayout>
    );
  }

  if (error) {
    return (
      <SidebarLayout role="delivery-agent" title="Dashboard" subtitle="Your delivery overview">
        <div className="flex flex-col items-center justify-center min-h-96 text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
          <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">Error Loading Dashboard</p>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <Button onClick={fetchDashboardData} className="inline-flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout 
      role="delivery-agent" 
      title="Dashboard"
      subtitle="Your delivery overview and statistics"
    >
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Ready for Pickup"
            value={stats.ready_for_pickup}
            subtitle="Orders to collect"
            icon={Package}
            color="text-blue-600"
            bgColor="text-blue-400"
          />
          
          <StatCard
            title="Picked Up"
            value={stats.picked_up}
            subtitle="Ready to deliver"
            icon={Truck}
            color="text-orange-600"
            bgColor="text-orange-400"
          />
          
          <StatCard
            title="Out for Delivery"
            value={stats.out_for_delivery}
            subtitle="On the way"
            icon={Navigation}
            color="text-purple-600"
            bgColor="text-purple-400"
          />
          
          <StatCard
            title="Delivered Today"
            value={stats.delivered}
            subtitle="Completed orders"
            icon={CheckCircle}
            color="text-green-600"
            bgColor="text-green-400"
          />
        </div>

        {/* Quick Actions & Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Quick Actions</h2>
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
            </div>
            
            <div className="space-y-4">
              <Button 
                className="w-full justify-between" 
                onClick={() => navigate('/delivery-agent/deliveries')}
              >
                <div className="flex items-center">
                  <Package className="h-4 w-4 mr-2" />
                  View All Deliveries
                </div>
                <ArrowRight className="h-4 w-4" />
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full justify-between"
                onClick={fetchDashboardData}
              >
                <div className="flex items-center">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Data
                </div>
              </Button>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="text-center p-3 bg-muted rounded-lg">
                  <p className="text-2xl font-bold text-primary">{stats.total}</p>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <p className="text-2xl font-bold text-green-600">
                    {stats.total > 0 ? Math.round((stats.delivered / stats.total) * 100) : 0}%
                  </p>
                  <p className="text-sm text-muted-foreground">Completion Rate</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Recent Orders Preview */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Recent Orders</h2>
              <Clock className="h-5 w-5 text-muted-foreground" />
            </div>
            
            <div className="space-y-3">
              {recentOrders.slice(0, 4).map(order => (
                <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">Order #{order.id}</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeClass(order.status)}`}>
                        {order.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {order.delivery_address}
                    </p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    LKR {parseFloat(order.total_amount).toFixed(2)}
                  </div>
                </div>
              ))}
              
              {recentOrders.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No recent orders</p>
                </div>
              )}
              
              {recentOrders.length > 0 && (
                <Button 
                  variant="ghost" 
                  className="w-full mt-4"
                  onClick={() => navigate('/delivery-agent/deliveries')}
                >
                  View All Deliveries
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </SidebarLayout>
  );
}