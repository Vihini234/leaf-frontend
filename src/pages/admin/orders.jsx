import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Eye,
  RefreshCw,
  User,
  MapPin,
  Phone,
  DollarSign,
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  UserX,
  UserPlus,
  ShoppingBag
} from 'lucide-react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { useCurrency } from '@/lib/currency';
import orderService from '@/lib/services/orderService';
import userService from '@/lib/services/userService';

const STATUS_COLORS = {
  'pending': 'bg-yellow-100 text-yellow-800',
  'confirmed': 'bg-blue-100 text-blue-800',
  'ready_for_pickup': 'bg-purple-100 text-purple-800',
  'assigned': 'bg-indigo-100 text-indigo-800',
  'picked_up': 'bg-orange-100 text-orange-800',
  'in_transit': 'bg-orange-100 text-orange-800',
  'out_for_delivery': 'bg-indigo-100 text-indigo-800',
  'delivered': 'bg-green-100 text-green-800',
  'cancelled': 'bg-red-100 text-red-800'
};

const STATUS_ICONS = {
  'pending': Clock,
  'confirmed': CheckCircle,
  'ready_for_pickup': Package,
  'assigned': UserPlus,
  'picked_up': Truck,
  'in_transit': Truck,
  'out_for_delivery': Truck,
  'delivered': CheckCircle,
  'cancelled': XCircle
};

const STATUS_LABELS = {
  'pending': 'Pending',
  'confirmed': 'Confirmed',
  'ready_for_pickup': 'Ready for Pickup',
  'assigned': 'Assigned',
  'picked_up': 'Picked Up',
  'in_transit': 'In Transit',
  'out_for_delivery': 'Out for Delivery',
  'delivered': 'Delivered',
  'cancelled': 'Cancelled'
};

function OrderCard({ order, onViewDetails, onUnassignAgent, onAssignAgent, onReassignAgent, onUpdateStatus }) {
  const { formatPrice } = useCurrency();
  const StatusIcon = STATUS_ICONS[order.status] || Clock;

  return (
    <Card className="p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <CardTitle className="text-lg">Order #{order.id}</CardTitle>
            <div className="text-sm text-muted-foreground">
              {new Date(order.created_at).toLocaleDateString()}
            </div>
          </div>
          <Badge className={STATUS_COLORS[order.status]}>
            <StatusIcon className="h-3 w-3 mr-1" />
            {STATUS_LABELS[order.status]}
          </Badge>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span>{order.customer_name}</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-muted-foreground">{order.delivery_address}</p>
            </div>
          </div>
          {order.customer_phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{order.customer_phone}</span>
            </div>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <span className="font-bold text-green-600">{formatPrice(order.total_amount)}</span>
          </div>
          {order.delivery_agent_name && (
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-muted-foreground" />
              <span>{order.delivery_agent_name}</span>
            </div>
          )}
        </div>
      </div>

      {order.items && order.items.length > 0 && (
        <div className="mb-4">
          <h4 className="font-medium mb-2">Items:</h4>
          <div className="text-sm">
            {order.items.slice(0, 3).map((item, index) => (
              <div key={`${order.id}-item-${index}`} className="text-muted-foreground">
                {item.product_name} x {item.quantity}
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

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => onViewDetails(order)}>
          <Eye className="h-4 w-4 mr-1" />
          View Details
        </Button>

        {/* Assignment Actions */}
        {order.status === 'ready_for_pickup' && !order.delivery_agent_id && (
          <Button
            variant="default"
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => onAssignAgent(order)}
          >
            <UserPlus className="h-4 w-4 mr-1" />
            Assign Agent
          </Button>
        )}

        {order.delivery_agent_name && order.status === 'assigned' && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onUnassignAgent(order.id)}
            >
              <UserX className="h-4 w-4 mr-1" />
              Unassign
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onReassignAgent(order)}
            >
              <UserPlus className="h-4 w-4 mr-1" />
              Reassign
            </Button>
          </>
        )}

        {/* Status Update Actions */}
        {['assigned', 'picked_up', 'in_transit'].includes(order.status) && (
          <Button
            variant="default"
            size="sm"
            onClick={() => onUpdateStatus(order.id, 'delivered')}
            className="bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Mark Delivered
          </Button>
        )}

        {order.status === 'pending' && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onUpdateStatus(order.id, 'cancelled')}
          >
            <XCircle className="h-4 w-4 mr-1" />
            Cancel Order
          </Button>
        )}
      </div>
    </Card>
  );
}

function OrderDetailsDialog({ order, onClose, onUnassignAgent }) {
  const { formatPrice } = useCurrency();

  if (!order) return null;

  return (
    <Dialog open={!!order} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Order #{order.id} Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Badge className={STATUS_COLORS[order.status]} variant="outline">
              {STATUS_LABELS[order.status]}
            </Badge>
            <div className="text-sm text-muted-foreground">
              Placed on {new Date(order.created_at).toLocaleDateString()}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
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
                  <span className="font-medium">Address:</span> {order.delivery_address}
                </div>
                {order.delivery_agent_name && (
                  <div>
                    <span className="font-medium">Agent:</span> {order.delivery_agent_name}
                    {order.status === 'assigned' && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="ml-2"
                        onClick={() => onUnassignAgent(order.id)}
                      >
                        <UserX className="h-4 w-4 mr-1" />
                        Unassign
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Order Items</h3>
            <div className="space-y-2">
              {order.items?.map((item, index) => (
                <div key={`dialog-${order.id}-item-${index}`} className="flex justify-between items-center py-2 border-b last:border-b-0">
                  <div>
                    <div className="font-medium">{item.product_name}</div>
                    <div className="text-sm text-muted-foreground">
                      Quantity: {item.quantity} | Unit Price: {formatPrice(item.unit_price)}
                    </div>
                  </div>
                  <div className="font-medium">{formatPrice(item.total_price)}</div>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2 font-bold text-lg">
                <span>Total:</span>
                <span className="text-green-600">{formatPrice(order.total_amount)}</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AssignmentDialog({ 
  isOpen, 
  onClose, 
  deliveryAgents, 
  selectedOrder, 
  onAssign, 
  title = "Assign Delivery Agent"
}) {
  const [selectedAgentId, setSelectedAgentId] = useState('');

  const handleAssign = () => {
    if (selectedAgentId && selectedOrder) {
      onAssign(selectedOrder.id, selectedAgentId);
      setSelectedAgentId('');
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Select Delivery Agent:
            </label>
            <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose an agent..." />
              </SelectTrigger>
              <SelectContent>
                {deliveryAgents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id.toString()}>
                    {agent.name} - {agent.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleAssign} disabled={!selectedAgentId}>
              Assign
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [deliveryAgents, setDeliveryAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // Assignment dialog states
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showReassignDialog, setShowReassignDialog] = useState(false);
  const [selectedOrderForAssign, setSelectedOrderForAssign] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const [ordersResponse, agentsResponse] = await Promise.all([
        orderService.getAllOrders(),
        userService.getDeliveryAgents()
      ]);
      
      if (Array.isArray(ordersResponse)) {
        setOrders(ordersResponse);
      } else if (ordersResponse?.data) {
        setOrders(ordersResponse.data);
      }
      
      if (Array.isArray(agentsResponse)) {
        setDeliveryAgents(agentsResponse);
      } else if (agentsResponse?.data) {
        setDeliveryAgents(agentsResponse.data);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // Filter orders based on search term, status filter, and active tab
  useEffect(() => {
    let filtered = orders;

    // Filter by active tab
    if (activeTab !== 'all') {
      if (activeTab === 'in_transit') {
        filtered = filtered.filter(order => ['picked_up', 'in_transit', 'out_for_delivery'].includes(order.status));
      } else {
        filtered = filtered.filter(order => order.status === activeTab);
      }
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
      assigned: orders.filter(o => o.status === 'assigned').length,
      in_transit: orders.filter(o => ['picked_up', 'in_transit', 'out_for_delivery'].includes(o.status)).length,
      delivered: orders.filter(o => o.status === 'delivered').length,
    };
  };

  const counts = getTabCounts();

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
  };

  const handleUnassignAgent = async (orderId) => {
    try {
      await orderService.unassignDeliveryAgent(orderId);
      toast.success('Delivery agent unassigned successfully');
      loadOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(null);
      }
    } catch (error) {
      console.error('Error unassigning agent:', error);
      toast.error('Failed to unassign delivery agent');
    }
  };

  const handleAssignAgent = (order) => {
    setSelectedOrderForAssign(order);
    setShowAssignDialog(true);
  };

  const handleReassignAgent = (order) => {
    setSelectedOrderForAssign(order);
    setShowReassignDialog(true);
  };

  const performAssignment = async (orderId, agentId) => {
    try {
      await orderService.assignDeliveryAgent(orderId, agentId);
      toast.success('Delivery agent assigned successfully');
      loadOrders();
    } catch (error) {
      console.error('Error assigning agent:', error);
      toast.error('Failed to assign delivery agent');
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      toast.success(`Order status updated to ${STATUS_LABELS[newStatus]}`);
      loadOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Failed to update order status');
    }
  };

  if (loading) {
    return (
      <SidebarLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading orders...</p>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Order Management</h1>
        </div>

        {/* Search and Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search orders by ID, customer name, email, or agent..."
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
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="picked_up">Picked Up</SelectItem>
                <SelectItem value="in_transit">In Transit</SelectItem>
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
          <TabsList className="grid w-full grid-cols-7">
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
            <TabsTrigger value="assigned">
              Assigned ({counts.assigned})
            </TabsTrigger>
            <TabsTrigger value="in_transit">
              In Transit ({counts.in_transit})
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
                    onUnassignAgent={handleUnassignAgent}
                    onAssignAgent={handleAssignAgent}
                    onReassignAgent={handleReassignAgent}
                    onUpdateStatus={handleUpdateStatus}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Order Details Dialog */}
      <OrderDetailsDialog
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onUnassignAgent={handleUnassignAgent}
      />

      {/* Assignment Dialogs */}
      <AssignmentDialog
        isOpen={showAssignDialog}
        onClose={() => setShowAssignDialog(false)}
        deliveryAgents={deliveryAgents}
        selectedOrder={selectedOrderForAssign}
        onAssign={performAssignment}
        title="Assign Delivery Agent"
      />

      <AssignmentDialog
        isOpen={showReassignDialog}
        onClose={() => setShowReassignDialog(false)}
        deliveryAgents={deliveryAgents}
        selectedOrder={selectedOrderForAssign}
        onAssign={performAssignment}
        title="Reassign Delivery Agent"
      />
    </SidebarLayout>
  );
}