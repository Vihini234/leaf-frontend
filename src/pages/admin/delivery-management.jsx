import { useState, useEffect } from 'react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { 
  Search, 
  Truck, 
  Package, 
  User, 
  Calendar, 
  MapPin, 
  Phone,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
  Eye,
  UserPlus,
  RefreshCw,
  Plus,
  Star,
  ShoppingBag,
  DollarSign
} from 'lucide-react';
import { useCurrency } from '@/lib/currency';
import orderService from '@/lib/services/orderService';
import userService from '@/lib/services/userService';

export default function DeliveryManagement() {
  const { formatPrice } = useCurrency();
  const [orders, setOrders] = useState([]);
  const [deliveryAgents, setDeliveryAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState({});
  const [viewingOrder, setViewingOrder] = useState(null);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedOrderForAssign, setSelectedOrderForAssign] = useState(null);
  const [isReassignment, setIsReassignment] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ordersData, agentsData] = await Promise.all([
        orderService.getAllOrders(),
        userService.getDeliveryAgents()
      ]);
      // Ensure we have arrays
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setDeliveryAgents(Array.isArray(agentsData) ? agentsData : []);
    } catch (error) {
      console.error('Failed to load data:', error);
      // Set empty arrays on error
      setOrders([]);
      setDeliveryAgents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignDeliveryAgent = async (orderId) => {
    if (!selectedAgent) return;
    
    try {
      setUpdatingStatus(prev => ({ ...prev, [orderId]: true }));
      await orderService.assignDeliveryAgent(orderId, selectedAgent);
      setShowAssignDialog(false);
      setSelectedAgent('');
      setSelectedOrderForAssign(null);
      await loadData(); // Refresh data
    } catch (error) {
      console.error('Failed to assign delivery agent:', error);
      
      // Handle specific error messages
      let errorMessage = 'Failed to assign delivery agent. Please try again.';
      
      if (error.response?.data?.message) {
        const serverMessage = error.response.data.message;
        if (serverMessage.includes('ready for pickup')) {
          errorMessage = 'This order must be marked as "Ready for Pickup" by the farmer before assigning a delivery agent.';
        } else if (serverMessage.includes('not found')) {
          errorMessage = 'Order not found. Please refresh and try again.';
        } else {
          errorMessage = serverMessage;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      alert(errorMessage);
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const handleReassignDeliveryAgent = async (orderId) => {
    if (!selectedAgent) return;
    
    try {
      setUpdatingStatus(prev => ({ ...prev, [orderId]: true }));
      await orderService.transferDeliveryAgent(orderId, selectedAgent);
      setShowAssignDialog(false);
      setSelectedAgent('');
      setSelectedOrderForAssign(null);
      await loadData(); // Refresh data
    } catch (error) {
      console.error('Failed to reassign delivery agent:', error);
      
      // Handle specific error messages for reassignment
      let errorMessage = 'Failed to reassign delivery agent. Please try again.';
      
      if (error.response?.data?.message) {
        const serverMessage = error.response.data.message;
        if (serverMessage.includes('not found')) {
          errorMessage = 'Order not found. Please refresh and try again.';
        } else {
          errorMessage = serverMessage;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      alert(errorMessage);
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const openAssignDialog = (order, isReassign = false) => {
    setSelectedOrderForAssign(order);
    setShowAssignDialog(true);
    setSelectedAgent('');
    setIsReassignment(isReassign);
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingStatus(prev => ({ ...prev, [orderId]: true }));
      await orderService.updateOrderStatus(orderId, newStatus);
      await loadData(); // Refresh data
    } catch (error) {
      console.error('Failed to update order status:', error);
      alert('Failed to update order status. Please try again.');
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'Pending', variant: 'secondary' },
      ready_for_pickup: { label: 'Ready for Pickup', variant: 'outline' },
      assigned: { label: 'Assigned', variant: 'default' },
      picked_up: { label: 'Picked Up', variant: 'default' },
      in_transit: { label: 'In Transit', variant: 'default' },
      delivered: { label: 'Delivered', variant: 'success' },
      cancelled: { label: 'Cancelled', variant: 'destructive' }
    };
    
    const config = statusConfig[status] || { label: status, variant: 'secondary' };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'ready_for_pickup':
        return <Package className="h-4 w-4 text-blue-500" />;
      case 'assigned':
      case 'picked_up':
      case 'in_transit':
        return <Truck className="h-4 w-4 text-orange-500" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const filteredOrders = (orders || []).filter(order => {
    const matchesSearch = 
      order.id.toString().includes(searchTerm) ||
      order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.delivery_agent_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const deliveryStats = {
    total: (orders || []).length,
    pending: (orders || []).filter(o => o.status === 'pending').length,
    ready: (orders || []).filter(o => o.status === 'ready_for_pickup').length,
    assigned: (orders || []).filter(o => o.status === 'assigned').length,
    inTransit: (orders || []).filter(o => ['picked_up', 'in_transit'].includes(o.status)).length,
    delivered: (orders || []).filter(o => o.status === 'delivered').length,
    cancelled: (orders || []).filter(o => o.status === 'cancelled').length
  };

  if (loading) {
    return (
      <SidebarLayout role="admin" title="Delivery Management" subtitle="Manage orders and delivery assignments">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-600">Loading delivery data...</p>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout 
      role="admin" 
      title="Delivery Management" 
      subtitle="Manage orders and delivery assignments"
    >
      <div className="space-y-6">
        {/* Quick Actions Header */}
        <Card className="p-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
            <div>
              <h2 className="text-xl font-semibold">Delivery Management</h2>
              <p className="text-gray-600">Assign agents, track orders, and manage deliveries</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => loadData()} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button 
                onClick={() => {
                  const readyOrders = orders.filter(o => o.status === 'ready_for_pickup' && !o.delivery_agent_id);
                  if (readyOrders.length > 0) {
                    openAssignDialog(readyOrders[0]);
                  } else {
                    alert('No orders ready for assignment');
                  }
                }}
                size="sm"
                disabled={orders.filter(o => o.status === 'ready_for_pickup' && !o.delivery_agent_id).length === 0}
              >
                <Plus className="h-4 w-4 mr-2" />
                Quick Assign
              </Button>
            </div>
          </div>
        </Card>

        {/* Delivery Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <Card className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{deliveryStats.total}</p>
              <p className="text-sm text-gray-600">Total Orders</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{deliveryStats.pending}</p>
              <p className="text-sm text-gray-600">Pending</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{deliveryStats.ready}</p>
              <p className="text-sm text-gray-600">Ready</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{deliveryStats.assigned}</p>
              <p className="text-sm text-gray-600">Assigned</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{deliveryStats.inTransit}</p>
              <p className="text-sm text-gray-600">In Transit</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{deliveryStats.delivered}</p>
              <p className="text-sm text-gray-600">Delivered</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{deliveryStats.cancelled}</p>
              <p className="text-sm text-gray-600">Cancelled</p>
            </div>
          </Card>
        </div>

        {/* Enhanced Filters and Search */}
        <Card className="p-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by order ID, customer name, or delivery agent..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status ({deliveryStats.total})</SelectItem>
                    <SelectItem value="pending">Pending ({deliveryStats.pending})</SelectItem>
                    <SelectItem value="ready_for_pickup">Ready for Pickup ({deliveryStats.ready})</SelectItem>
                    <SelectItem value="assigned">Assigned ({deliveryStats.assigned})</SelectItem>
                    <SelectItem value="picked_up">Picked Up</SelectItem>
                    <SelectItem value="in_transit">In Transit ({deliveryStats.inTransit})</SelectItem>
                    <SelectItem value="delivered">Delivered ({deliveryStats.delivered})</SelectItem>
                    <SelectItem value="cancelled">Cancelled ({deliveryStats.cancelled})</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Quick Filter Badges */}
            <div className="flex flex-wrap gap-2">
              <Button 
                variant={statusFilter === 'ready_for_pickup' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setStatusFilter('ready_for_pickup')}
                className="h-8"
              >
                <Package className="h-3 w-3 mr-1" />
                Ready ({deliveryStats.ready})
              </Button>
              <Button 
                variant={statusFilter === 'assigned' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setStatusFilter('assigned')}
                className="h-8"
              >
                <User className="h-3 w-3 mr-1" />
                Assigned ({deliveryStats.assigned})
              </Button>
              <Button 
                variant={statusFilter === 'in_transit' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setStatusFilter('in_transit')}
                className="h-8"
              >
                <Truck className="h-3 w-3 mr-1" />
                In Transit ({deliveryStats.inTransit})
              </Button>
              {statusFilter !== 'all' && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setStatusFilter('all')}
                  className="h-8"
                >
                  Clear Filter
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Orders List */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <Card className="p-12 text-center">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
            </Card>
          ) : (
            filteredOrders.map((order) => (
              <Card key={order.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(order.status)}
                    <div>
                      <h3 className="font-semibold text-lg">Order #{order.id}</h3>
                      <p className="text-sm text-gray-600">
                        Placed {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(order.status)}
                    <p className="text-sm font-medium mt-1">{formatPrice(order.total_amount)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium">{order.customer_name}</p>
                      <p className="text-xs text-gray-600">{order.customer_phone}</p>
                    </div>
                  </div>
                  
                  {order.delivery_agent_name && (
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium">{order.delivery_agent_name}</p>
                        <p className="text-xs text-gray-600">{order.delivery_agent_phone}</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium">{order.delivery_district}</p>
                      <p className="text-xs text-gray-600 truncate">{order.delivery_address}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium">{order.item_count} items</p>
                      <p className="text-xs text-gray-600">Order Items</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium">{new Date(order.created_at).toLocaleDateString()}</p>
                      <p className="text-xs text-gray-600">{new Date(order.created_at).toLocaleTimeString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium">{formatPrice(order.total_amount)}</p>
                      <p className="text-xs text-gray-600">Order Value</p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 pt-4 border-t">
                  {order.status === 'ready_for_pickup' && !order.delivery_agent_id && (
                    <Button 
                      onClick={() => openAssignDialog(order)}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      Assign Delivery Agent
                    </Button>
                  )}

                  {order.status === 'pending' && (
                    <>
                      <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 px-3 py-2 rounded border border-amber-200">
                        <AlertCircle className="h-4 w-4" />
                        <span>Waiting for farmer to mark ready for pickup</span>
                      </div>
                      <Button 
                        onClick={() => handleUpdateOrderStatus(order.id, 'cancelled')}
                        variant="destructive"
                        size="sm"
                        disabled={updatingStatus[order.id]}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        {updatingStatus[order.id] ? 'Cancelling...' : 'Cancel Order'}
                      </Button>
                    </>
                  )}

                  {['assigned', 'picked_up', 'in_transit'].includes(order.status) && (
                    <>
                      <Button 
                        onClick={() => handleUpdateOrderStatus(order.id, 'delivered')}
                        variant="default"
                        size="sm"
                        disabled={updatingStatus[order.id]}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {updatingStatus[order.id] ? 'Updating...' : 'Mark as Delivered'}
                      </Button>
                      
                      <Button 
                        onClick={() => openAssignDialog(order, true)}
                        variant="outline"
                        size="sm"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Reassign Agent
                      </Button>
                    </>
                  )}

                  <Button 
                    onClick={() => setViewingOrder(order)}
                    variant="outline"
                    size="sm"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Assignment Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isReassignment ? 'Reassign Delivery Agent' : 'Assign Delivery Agent'}</DialogTitle>
          </DialogHeader>
          
          {selectedOrderForAssign && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Order Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order ID:</span>
                    <span className="font-medium">#{selectedOrderForAssign.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Customer:</span>
                    <span className="font-medium">{selectedOrderForAssign.customer_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <div>{getStatusBadge(selectedOrderForAssign.status)}</div>
                  </div>
                  {selectedOrderForAssign.delivery_agent_name && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Current Agent:</span>
                      <span className="font-medium">{selectedOrderForAssign.delivery_agent_name}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">District:</span>
                    <span className="font-medium">{selectedOrderForAssign.delivery_district}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Value:</span>
                    <span className="font-medium">{formatPrice(selectedOrderForAssign.total_amount)}</span>
                  </div>
                </div>
                
                {!isReassignment && selectedOrderForAssign.status !== 'ready_for_pickup' && (
                  <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-center gap-2 text-amber-700">
                      <AlertCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Assignment Not Available</span>
                    </div>
                    <p className="text-sm text-amber-600 mt-1">
                      This order must be marked as "Ready for Pickup" by the farmer before assigning a delivery agent.
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Select Delivery Agent</label>
                <Select value={selectedAgent} onValueChange={setSelectedAgent}>
                  <SelectTrigger>
                    <User className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Choose an agent..." />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveryAgents.map((agent) => (
                      <SelectItem key={agent.id} value={agent.id.toString()}>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-xs">
                              {agent.first_name[0]}{agent.last_name[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{agent.first_name} {agent.last_name}</p>
                            <p className="text-xs text-gray-500">{agent.phone}</p>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={() => isReassignment ? 
                    handleReassignDeliveryAgent(selectedOrderForAssign.id) : 
                    handleAssignDeliveryAgent(selectedOrderForAssign.id)
                  }
                  disabled={
                    !selectedAgent || 
                    updatingStatus[selectedOrderForAssign.id] || 
                    (!isReassignment && selectedOrderForAssign.status !== 'ready_for_pickup')
                  }
                  className="flex-1"
                >
                  {updatingStatus[selectedOrderForAssign.id] ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      {isReassignment ? 'Reassigning...' : 'Assigning...'}
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      {isReassignment ? 'Reassign Agent' : 
                       (!isReassignment && selectedOrderForAssign.status !== 'ready_for_pickup') ? 'Cannot Assign' : 'Assign Agent'}
                    </>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowAssignDialog(false)}
                  disabled={updatingStatus[selectedOrderForAssign.id]}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Order Details Dialog */}
      <Dialog open={!!viewingOrder} onOpenChange={() => setViewingOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          
          {viewingOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Customer Information</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="text-gray-600">Name:</span> {viewingOrder.customer_name}</p>
                    <p><span className="text-gray-600">Phone:</span> {viewingOrder.customer_phone}</p>
                    <p><span className="text-gray-600">Address:</span> {viewingOrder.delivery_address}</p>
                    <p><span className="text-gray-600">District:</span> {viewingOrder.delivery_district}</p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Order Information</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="text-gray-600">Order ID:</span> #{viewingOrder.id}</p>
                    <p><span className="text-gray-600">Status:</span> {getStatusBadge(viewingOrder.status)}</p>
                    <p><span className="text-gray-600">Date:</span> {new Date(viewingOrder.created_at).toLocaleString()}</p>
                    <p><span className="text-gray-600">Total:</span> {formatPrice(viewingOrder.total_amount)}</p>
                  </div>
                </div>
              </div>

              {viewingOrder.delivery_agent_name && (
                <div>
                  <h4 className="font-medium mb-2">Delivery Agent</h4>
                  <div className="bg-gray-50 p-3 rounded-lg text-sm">
                    <p><span className="text-gray-600">Name:</span> {viewingOrder.delivery_agent_name}</p>
                    <p><span className="text-gray-600">Phone:</span> {viewingOrder.delivery_agent_phone}</p>
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-medium mb-2">Order Items ({viewingOrder.item_count})</h4>
                <div className="bg-gray-50 p-3 rounded-lg text-sm">
                  <p className="text-gray-600">Item details will be loaded here...</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </SidebarLayout>
  );
}