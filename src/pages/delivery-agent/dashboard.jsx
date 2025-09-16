import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import orderService from '@/lib/services/orderService';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import SidebarLayout from '@/components/layouts/SidebarLayout';
import { 
  Truck, 
  MapPin, 
  Clock, 
  CheckCircle, 
  Package, 
  AlertTriangle,
  Phone,
  Navigation,
  RefreshCw
} from 'lucide-react';

export default function DeliveryAgentDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [stats, setStats] = useState({
    assigned: 0,
    pickedUp: 0,
    inTransit: 0,
    delivered: 0
  });

  const fetchOrders = useCallback(async () => {
    if (!user?.id) return;
    
    setLoading(true);
    setError(null);
    try {
      // Get orders assigned to this delivery agent
      const response = await orderService.getDeliveryAgentOrders(user.id);
      const ordersData = response.data || [];
      setOrders(ordersData);
      
      // Calculate stats
      const newStats = {
        assigned: ordersData.filter(o => o.status === 'assigned').length,
        pickedUp: ordersData.filter(o => o.status === 'picked_up').length,
        inTransit: ordersData.filter(o => o.status === 'in_transit').length,
        delivered: ordersData.filter(o => o.status === 'delivered').length
      };
      setStats(newStats);
      
    } catch (err) {
      console.error('Error fetching delivery orders:', err);
      setError(err.message || 'Failed to load delivery orders');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingStatus(orderId);
    try {
      await orderService.updateOrderStatus(orderId, {
        status: newStatus,
        updated_by: user.id
      });
      
      // Refresh orders after update
      await fetchOrders();
      
    } catch (err) {
      console.error('Error updating order status:', err);
      setError(err.message || 'Failed to update order status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'assigned': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'picked_up': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'in_transit': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const getNextAction = (status) => {
    switch (status) {
      case 'assigned': return { text: 'Pick Up', nextStatus: 'picked_up', icon: Package };
      case 'picked_up': return { text: 'Start Transit', nextStatus: 'in_transit', icon: Truck };
      case 'in_transit': return { text: 'Mark Delivered', nextStatus: 'delivered', icon: CheckCircle };
      default: return null;
    }
  };

  if (loading) {
    return (
      <SidebarLayout role="delivery-agent" title="Delivery Dashboard">
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1,2].map(i => (
              <div key={i} className="h-96 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            ))}
          </div>
        </div>
      </SidebarLayout>
    );
  }

  if (error) {
    return (
      <SidebarLayout role="delivery-agent" title="Delivery Dashboard">
        <div className="flex flex-col items-center justify-center min-h-96 text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
          <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">Error Loading Deliveries</p>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <Button onClick={fetchOrders} className="inline-flex items-center gap-2">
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
      title="Delivery Dashboard"
      subtitle="Manage your delivery assignments and routes"
    >
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Assigned</p>
                <p className="text-3xl font-bold text-blue-600">{stats.assigned}</p>
                <p className="text-sm text-gray-500">Ready for pickup</p>
              </div>
              <Package className="h-8 w-8 text-blue-400" />
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Picked Up</p>
                <p className="text-3xl font-bold text-orange-600">{stats.pickedUp}</p>
                <p className="text-sm text-gray-500">Ready to deliver</p>
              </div>
              <Truck className="h-8 w-8 text-orange-400" />
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">In Transit</p>
                <p className="text-3xl font-bold text-purple-600">{stats.inTransit}</p>
                <p className="text-sm text-gray-500">On the way</p>
              </div>
              <Navigation className="h-8 w-8 text-purple-400" />
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Delivered</p>
                <p className="text-3xl font-bold text-green-600">{stats.delivered}</p>
                <p className="text-sm text-gray-500">Completed today</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
          </Card>
        </div>

        {/* Active Deliveries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Assigned Orders */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Assigned Orders</h2>
              <Button onClick={fetchOrders} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {orders.filter(order => order.status === 'assigned').map(order => (
                <OrderCard 
                  key={order.id} 
                  order={order} 
                  onUpdateStatus={updateOrderStatus}
                  updating={updatingStatus === order.id}
                  getStatusColor={getStatusColor}
                  getNextAction={getNextAction}
                />
              ))}
              {orders.filter(order => order.status === 'assigned').length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No assigned orders</p>
                </div>
              )}
            </div>
          </Card>

          {/* Active Deliveries */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Active Deliveries</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {orders.filter(order => ['picked_up', 'in_transit'].includes(order.status)).map(order => (
                <OrderCard 
                  key={order.id} 
                  order={order} 
                  onUpdateStatus={updateOrderStatus}
                  updating={updatingStatus === order.id}
                  getStatusColor={getStatusColor}
                  getNextAction={getNextAction}
                />
              ))}
              {orders.filter(order => ['picked_up', 'in_transit'].includes(order.status)).length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Truck className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No active deliveries</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Recent Deliveries */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Deliveries</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {orders.filter(order => order.status === 'delivered').slice(0, 5).map(order => (
              <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">Order #{order.id}</span>
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(order.status)}`}>
                      Delivered
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{order.delivery_address}</p>
                  <p className="text-xs text-gray-500">Rs {order.total_amount}</p>
                </div>
                <div className="text-right text-sm text-gray-500">
                  <CheckCircle className="h-5 w-5 text-green-500 mx-auto mb-1" />
                  Completed
                </div>
              </div>
            ))}
            {orders.filter(order => order.status === 'delivered').length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No recent deliveries</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </SidebarLayout>
  );
}

// Order Card Component
function OrderCard({ order, onUpdateStatus, updating, getStatusColor, getNextAction }) {
  const nextAction = getNextAction(order.status);
  
  return (
    <div className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-medium">Order #{order.id}</span>
          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(order.status)}`}>
            {order.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            <span>{order.delivery_address}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{new Date(order.placed_at).toLocaleDateString()}</span>
          </div>
          <div className="font-medium text-green-600">Rs {order.total_amount}</div>
        </div>
      </div>
      <div className="flex flex-col gap-2 ml-4">
        {nextAction && (
          <Button 
            size="sm" 
            onClick={() => onUpdateStatus(order.id, nextAction.nextStatus)}
            disabled={updating}
            className="min-w-24"
          >
            {updating ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <nextAction.icon className="h-4 w-4 mr-1" />
                {nextAction.text}
              </>
            )}
          </Button>
        )}
        <Button variant="outline" size="sm" className="min-w-24">
          <Phone className="h-4 w-4 mr-1" />
          Call
        </Button>
      </div>
    </div>
  );
}