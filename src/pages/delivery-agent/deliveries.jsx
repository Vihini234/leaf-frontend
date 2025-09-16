import React, { useState, useEffect } from 'react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import {
  Package,
  Search,
  Filter,
  RefreshCw,
  MapPin,
  Phone,
  User,
  Calendar,
  DollarSign,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
} from 'lucide-react';
import orderService from '@/lib/services/orderService';
import { useAuth } from '@/lib/hooks/useAuth';

const STATUS_COLORS = {
  'pending': 'bg-yellow-500',
  'confirmed': 'bg-blue-500', 
  'ready_for_pickup': 'bg-purple-500',
  'picked_up': 'bg-orange-500',
  'out_for_delivery': 'bg-indigo-500',
  'delivered': 'bg-green-500',
  'cancelled': 'bg-red-500'
};

const STATUS_LABELS = {
  'pending': 'Pending',
  'confirmed': 'Confirmed',
  'ready_for_pickup': 'Ready for Pickup',
  'picked_up': 'Picked Up',
  'out_for_delivery': 'Out for Delivery', 
  'delivered': 'Delivered',
  'cancelled': 'Cancelled'
};

function OrderCard({ order, onStatusUpdate, onViewDetails }) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusUpdate = async (newStatus) => {
    setIsUpdating(true);
    try {
      await onStatusUpdate(order.id, newStatus);
      toast.success(`Order status updated to ${STATUS_LABELS[newStatus]}`);
    } catch {
      toast.error('Failed to update order status');
    } finally {
      setIsUpdating(false);
    }
  };

  const getAvailableActions = () => {
    switch (order.status) {
      case 'ready_for_pickup':
        return [
          { status: 'picked_up', label: 'Mark as Picked Up', variant: 'default' }
        ];
      case 'picked_up':
        return [
          { status: 'out_for_delivery', label: 'Start Delivery', variant: 'default' }
        ];
      case 'out_for_delivery':
        return [
          { status: 'delivered', label: 'Mark as Delivered', variant: 'default' }
        ];
      default:
        return [];
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Package className="h-5 w-5 text-muted-foreground" />
            <div>
              <CardTitle className="text-lg">Order #{order.id}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {new Date(order.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
          <Badge 
            className={`${STATUS_COLORS[order.status]} text-white`}
          >
            {STATUS_LABELS[order.status]}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Customer Info */}
        <div className="flex items-center gap-2 text-sm">
          <User className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">Customer:</span>
          <span>{order.customer_name}</span>
        </div>
        
        {/* Delivery Address */}
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div>
            <span className="font-medium">Delivery Address:</span>
            <p className="text-muted-foreground">
              {order.delivery_address}
            </p>
          </div>
        </div>

        {/* Phone */}
        {order.customer_phone && (
          <div className="flex items-center gap-2 text-sm">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">Phone:</span>
            <span>{order.customer_phone}</span>
          </div>
        )}

        {/* Total Amount */}
        <div className="flex items-center gap-2 text-sm">
          <DollarSign className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">Total:</span>
          <span className="font-bold text-green-600">LKR {parseFloat(order.total_amount).toFixed(2)}</span>
        </div>

        {/* Order Items */}
        {order.items && order.items.length > 0 && (
          <div className="text-sm">
            <span className="font-medium">Items:</span>
            <div className="mt-1 space-y-1">
              {order.items.slice(0, 3).map((item, index) => (
                <div key={index} className="text-muted-foreground">
                  {item.quantity}x {item.product_name}
                </div>
              ))}
              {order.items.length > 3 && (
                <div className="text-muted-foreground">
                  +{order.items.length - 3} more items...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {getAvailableActions().map((action) => (
            <AlertDialog key={action.status}>
              <AlertDialogTrigger asChild>
                <Button 
                  variant={action.variant} 
                  size="sm"
                  disabled={isUpdating}
                >
                  {isUpdating ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : null}
                  {action.label}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Update Order Status</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to update order #{order.id} status to "{STATUS_LABELS[action.status]}"?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleStatusUpdate(action.status)}>
                    Update Status
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ))}
          
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onViewDetails(order)}
          >
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DeliveryAgentDeliveries() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('all');
  const { user: _user } = useAuth();

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await orderService.getDeliveryAgentOrders();
      if (response.success) {
        setOrders(response.data);
        setFilteredOrders(response.data);
      } else {
        throw new Error(response.message || 'Failed to load orders');
      }
    } catch (err) {
      console.error('Error loading orders:', err);
      setError(err.message);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const response = await orderService.updateOrderStatus(orderId, newStatus);
      if (response.success) {
        // Reload orders to get fresh data
        await loadOrders();
        return response;
      } else {
        throw new Error(response.message || 'Failed to update order status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  };

  const handleViewDetails = (order) => {
    // TODO: Implement order details modal or navigation
    console.log('View order details:', order);
    toast.info('Order details view coming soon!');
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // Filter orders based on search term, status filter, and active tab
  useEffect(() => {
    let filtered = orders;

    // Filter by active tab
    if (activeTab !== 'all') {
      filtered = filtered.filter(order => order.status === activeTab);
    }

    // Filter by status filter (if different from tab)
    if (statusFilter !== 'all' && statusFilter !== activeTab) {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(order => 
        order.id.toString().includes(searchTerm) ||
        order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.delivery_address?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  }, [orders, searchTerm, statusFilter, activeTab]);

  const getTabCounts = () => {
    return {
      all: orders.length,
      ready_for_pickup: orders.filter(o => o.status === 'ready_for_pickup').length,
      picked_up: orders.filter(o => o.status === 'picked_up').length,
      out_for_delivery: orders.filter(o => o.status === 'out_for_delivery').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
    };
  };

  const counts = getTabCounts();

  if (loading) {
    return (
      <SidebarLayout role="delivery-agent" title="Deliveries" subtitle="Manage your delivery orders">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </SidebarLayout>
    );
  }

  if (error) {
    return (
      <SidebarLayout role="delivery-agent" title="Deliveries" subtitle="Manage your delivery orders">
        <div className="text-center py-8">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-600 mb-2">Error Loading Orders</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={loadOrders} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout role="delivery-agent" title="Deliveries" subtitle="Manage your delivery orders">
      <div className="space-y-6">
        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search orders by ID, customer, or address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="ready_for_pickup">Ready for Pickup</SelectItem>
                <SelectItem value="picked_up">Picked Up</SelectItem>
                <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
              </SelectContent>
            </Select>
            
            <Button onClick={loadOrders} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">
              All ({counts.all})
            </TabsTrigger>
            <TabsTrigger value="ready_for_pickup">
              Ready ({counts.ready_for_pickup})
            </TabsTrigger>
            <TabsTrigger value="picked_up">
              Picked Up ({counts.picked_up})
            </TabsTrigger>
            <TabsTrigger value="out_for_delivery">
              Delivering ({counts.out_for_delivery})
            </TabsTrigger>
            <TabsTrigger value="delivered">
              Delivered ({counts.delivered})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Orders Found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || statusFilter !== 'all' 
                    ? 'No orders match your current filters.' 
                    : 'No orders assigned to you yet.'}
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleStatusUpdate}
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </SidebarLayout>
  );
}