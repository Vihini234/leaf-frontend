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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  RefreshCw,
  User,
  MapPin,
  Phone,
  Calendar,
  DollarSign,
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { useCurrency } from '@/lib/currency';
import orderService from '@/lib/services/orderService';

const STATUS_COLORS = {
  'pending': 'bg-yellow-100 text-yellow-800',
  'confirmed': 'bg-blue-100 text-blue-800',
  'ready_for_pickup': 'bg-purple-100 text-purple-800',
  'picked_up': 'bg-orange-100 text-orange-800',
  'out_for_delivery': 'bg-indigo-100 text-indigo-800',
  'delivered': 'bg-green-100 text-green-800',
  'cancelled': 'bg-red-100 text-red-800'
};

const STATUS_ICONS = {
  'pending': Clock,
  'confirmed': CheckCircle,
  'ready_for_pickup': Package,
  'picked_up': Truck,
  'out_for_delivery': Truck,
  'delivered': CheckCircle,
  'cancelled': XCircle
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

function OrderCard({ order, onViewDetails }) {
  const { formatPrice } = useCurrency();
  const StatusIcon = STATUS_ICONS[order.status] || Clock;
  
  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <StatusIcon className="h-5 w-5 text-muted-foreground" />
            <div>
              <CardTitle className="text-lg">Order #{order.id}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {new Date(order.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
          <Badge className={STATUS_COLORS[order.status]}>
            {STATUS_LABELS[order.status]}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Customer Info */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">Customer:</span>
            <span>{order.customer_name}</span>
          </div>
          
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
            <div>
              <span className="font-medium">Delivery Address:</span>
              <p className="text-muted-foreground">{order.delivery_address}</p>
            </div>
          </div>
          
          {order.customer_phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Phone:</span>
              <span>{order.customer_phone}</span>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">Total:</span>
            <span className="font-bold text-green-600">{formatPrice(order.total_amount)}</span>
          </div>
          
          {order.delivery_agent_name && (
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Delivery Agent:</span>
              <span>{order.delivery_agent_name}</span>
            </div>
          )}
        </div>

        {/* Order Items Preview */}
        {order.items && order.items.length > 0 && (
          <div className="text-sm">
            <span className="font-medium">Items:</span>
            <div className="mt-1 space-y-1">
              {order.items.slice(0, 3).map((item, index) => (
                <div key={index} className="text-muted-foreground">
                  {item.quantity}x {item.product_name} - {formatPrice(item.price)}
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

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onViewDetails(order)}>
            <Eye className="h-4 w-4 mr-1" />
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function OrderDetailsDialog({ order, onClose }) {
  const { formatPrice } = useCurrency();
  
  if (!order) return null;

  return (
    <Dialog open={!!order} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Order #{order.id} Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Order Status */}
          <div className="flex items-center gap-3">
            <Badge className={STATUS_COLORS[order.status]} variant="outline">
              {STATUS_LABELS[order.status]}
            </Badge>
            <span className="text-sm text-muted-foreground">
              Placed on {new Date(order.created_at).toLocaleDateString()}
            </span>
          </div>

          {/* Customer Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-3">Customer Information</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">Name:</span> {order.customer_name}
                </div>
                <div>
                  <span className="font-medium">Email:</span> {order.customer_email}
                </div>
                {order.customer_phone && (
                  <div>
                    <span className="font-medium">Phone:</span> {order.customer_phone}
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Delivery Information</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">Address:</span>
                  <p className="text-muted-foreground">{order.delivery_address}</p>
                </div>
                {order.delivery_agent_name && (
                  <div>
                    <span className="font-medium">Delivery Agent:</span> {order.delivery_agent_name}
                  </div>
                )}
                {order.delivery_notes && (
                  <div>
                    <span className="font-medium">Notes:</span>
                    <p className="text-muted-foreground">{order.delivery_notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div>
            <h3 className="font-semibold mb-3">Order Items</h3>
            <div className="space-y-3">
              {order.items?.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                      <Package className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                      <h4 className="font-medium">{item.product_name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {item.farmer_name} • {item.quantity} {item.unit}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatPrice(item.price)}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(item.price_per_unit)} per {item.unit}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Total Amount:</span>
              <span className="text-xl font-bold text-green-600">
                {formatPrice(order.total_amount)}
              </span>
            </div>
            {order.delivery_fee && (
              <div className="flex justify-between text-sm text-muted-foreground mt-1">
                <span>Delivery Fee:</span>
                <span>{formatPrice(order.delivery_fee)}</span>
              </div>
            )}
          </div>

          {/* Order Timeline */}
          {order.status_history && order.status_history.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Order Timeline</h3>
              <div className="space-y-2">
                {order.status_history.map((status, index) => (
                  <div key={index} className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="font-medium">{STATUS_LABELS[status.status]}</span>
                    <span className="text-muted-foreground">
                      {new Date(status.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('all');
  const [viewingOrder, setViewingOrder] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await orderService.getAllOrders();
      if (Array.isArray(response)) {
        setOrders(response);
        setFilteredOrders(response);
      } else if (response.success && Array.isArray(response.data)) {
        setOrders(response.data);
        setFilteredOrders(response.data);
      } else {
        throw new Error('Failed to load orders');
      }
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (order) => {
    setViewingOrder(order);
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
        order.customer_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.delivery_agent_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  }, [orders, searchTerm, statusFilter, activeTab]);

  const getTabCounts = () => {
    return {
      all: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      confirmed: orders.filter(o => o.status === 'confirmed').length,
      ready_for_pickup: orders.filter(o => o.status === 'ready_for_pickup').length,
      out_for_delivery: orders.filter(o => o.status === 'out_for_delivery').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
    };
  };

  const counts = getTabCounts();

  if (loading) {
    return (
      <SidebarLayout role="admin" title="Order Management" subtitle="Manage all system orders">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout role="admin" title="Order Management" subtitle="Manage all system orders">
      <div className="space-y-6">
        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search orders by ID, customer, or delivery agent..."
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
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="ready_for_pickup">Ready for Pickup</SelectItem>
                <SelectItem value="picked_up">Picked Up</SelectItem>
                <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            
            <Button onClick={loadOrders} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="all">
              All ({counts.all})
            </TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({counts.pending})
            </TabsTrigger>
            <TabsTrigger value="confirmed">
              Confirmed ({counts.confirmed})
            </TabsTrigger>
            <TabsTrigger value="ready_for_pickup">
              Ready ({counts.ready_for_pickup})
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
                <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Orders Found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || statusFilter !== 'all'
                    ? 'No orders match your current filters.' 
                    : 'No orders found in the system.'}
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Order Details Dialog */}
        <OrderDetailsDialog 
          order={viewingOrder} 
          onClose={() => setViewingOrder(null)}
        />
      </div>
    </SidebarLayout>
  );
}