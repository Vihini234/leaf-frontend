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
  ShoppingBag,
  AlertTriangle,
  Zap
} from 'lucide-react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { Card } from '@/components/ui/card';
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
import { useCurrency } from '@/lib/currency';
import orderService from '@/lib/services/orderService';
import userService from '@/lib/services/userService';
import metadataService from '@/lib/services/metadataService';

// Utility function to safely parse dates
const parseDate = (dateString) => {
  if (!dateString) {
    console.warn('No date provided, using current date as fallback');
    return new Date();
  }
  
  // Handle different date formats that might come from backend
  let date = new Date(dateString);
  
  // Check if date is valid
  if (isNaN(date.getTime())) {
    // Try parsing common MySQL datetime format: YYYY-MM-DD HH:MM:SS
    const mysqlDate = dateString.replace(' ', 'T');
    date = new Date(mysqlDate);
    
    if (isNaN(date.getTime())) {
      // Try parsing with explicit timezone (assuming UTC if no timezone provided)
      const utcDate = new Date(dateString + 'Z');
      
      if (isNaN(utcDate.getTime())) {
        console.error('Invalid date format received:', dateString);
        return new Date(); // Return current date as fallback
      }
      
      return utcDate;
    }
  }
  
  return date;
};

// Utility function to filter delivery agents by district relevance
const filterAgentsByDistrict = (agents, orderDistrictId) => {
  if (!orderDistrictId || !agents.length) return [];
  
  // Only return agents from the same district
  const sameDistrictAgents = agents.filter(agent => agent.district_id === orderDistrictId);
  
  // Sort by name for consistent ordering
  return sameDistrictAgents.sort((a, b) => {
    const aName = `${a.first_name || ''} ${a.last_name || ''}`.trim();
    const bName = `${b.first_name || ''} ${b.last_name || ''}`.trim();
    return aName.localeCompare(bName);
  });
};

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

function OrderCard({ order, onViewDetails, onUnassignAgent, onAssignAgent, onUpdateStatus }) {
  const { formatPrice } = useCurrency();
  const StatusIcon = STATUS_ICONS[order.status] || Clock;

  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div>
            <div className="font-semibold text-base">Order #{order.id}</div>
            <div className="text-xs text-muted-foreground">
              {parseDate(order.placed_at || order.created_at).toLocaleDateString()}
            </div>
          </div>
          <Badge className={STATUS_COLORS[order.status]} variant="secondary">
            <StatusIcon className="h-3 w-3 mr-1" />
            {STATUS_LABELS[order.status]}
          </Badge>
        </div>
        <div className="text-right">
          <div className="font-bold text-green-600">{formatPrice(order.total_amount)}</div>
          <div className="text-xs text-muted-foreground">{order.items?.length || 0} items</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm">
            <User className="h-3 w-3 text-muted-foreground" />
            <span className="truncate">{order.customer_name}</span>
          </div>
          {order.customer_phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-3 w-3 text-muted-foreground" />
              <span className="truncate">{order.customer_phone}</span>
            </div>
          )}
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-3 w-3 text-muted-foreground" />
            <span className="truncate text-muted-foreground">{order.delivery_address}</span>
          </div>
          {order.delivery_agent_name && (
            <div className="flex items-center gap-2 text-sm">
              <Truck className="h-3 w-3 text-muted-foreground" />
              <span className="truncate">{order.delivery_agent_name}</span>
            </div>
          )}
        </div>
      </div>

      {/* Show only first 2 items with farmer district info */}
      {order.items && order.items.length > 0 && (
        <div className="mb-3">
          <div className="text-xs text-muted-foreground space-y-2">
            {order.items.slice(0, 2).map((item, index) => (
              <div key={`${order.id}-item-${index}`} className="border-l-2 border-green-200 pl-2">
                <div className="flex justify-between">
                  <span className="font-medium">{item.product_name} x {item.quantity}</span>
                  <span>{formatPrice(item.total_price)}</span>
                </div>
                {(item.farmer_name || item.farmer_district) && (
                  <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                    <User className="h-2 w-2" />
                    <span>
                      {item.farmer_name && `${item.farmer_name}`}
                      {item.farmer_name && item.farmer_district && ' • '}
                      {item.farmer_district && `${item.farmer_district} District`}
                    </span>
                  </div>
                )}
              </div>
            ))}
            {order.items.length > 2 && (
              <div className="text-center py-1 text-xs font-medium">
                +{order.items.length - 2} more items
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => onViewDetails(order)} className="flex-1 min-w-0">
          <Eye className="h-3 w-3 mr-1" />
          Details
        </Button>

        {/* Quick Action Buttons - Only show the most relevant ones */}
        {order.status === 'ready_for_pickup' && !order.delivery_agent_id && (
          <Button
            variant="default"
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => onAssignAgent(order)}
          >
            <UserPlus className="h-3 w-3 mr-1" />
            Assign
          </Button>
        )}

        {order.delivery_agent_name && order.status === 'assigned' && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onUnassignAgent(order.id)}
          >
            <UserX className="h-3 w-3 mr-1" />
            Unassign
          </Button>
        )}

        {['assigned', 'picked_up', 'in_transit'].includes(order.status) && (
          <Button
            variant="default"
            size="sm"
            onClick={() => onUpdateStatus(order.id, 'delivered')}
            className="bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="h-3 w-3 mr-1" />
            Deliver
          </Button>
        )}
      </div>
    </Card>
  );
}

function OrderDetailsDialog({ 
  order, 
  onClose, 
  onUnassignAgent, 
  onAssignAgent, 
  onReassignAgent, 
  onUpdateStatus,
  deliveryAgents,
  districts = []
}) {
  const { formatPrice } = useCurrency();
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showReassignDialog, setShowReassignDialog] = useState(false);

  if (!order) return null;

  const StatusIcon = STATUS_ICONS[order.status] || Clock;

  return (
    <>
      <Dialog open={!!order} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <DialogTitle className="text-2xl">Order #{order.id}</DialogTitle>
                <Badge className={STATUS_COLORS[order.status]} variant="outline">
                  <StatusIcon className="h-4 w-4 mr-1" />
                  {STATUS_LABELS[order.status]}
                </Badge>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-green-600">{formatPrice(order.total_amount)}</div>
                <div className="text-sm text-muted-foreground">
                  Placed on {parseDate(order.placed_at || order.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Quick Actions Bar */}
            <div className="flex flex-wrap gap-2 p-4 bg-muted/50 rounded-lg">
              {order.status === 'ready_for_pickup' && !order.delivery_agent_id && (
                <Button
                  variant="default"
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => setShowAssignDialog(true)}
                >
                  <UserPlus className="h-4 w-4 mr-1" />
                  Assign Delivery Agent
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
                    Unassign Agent
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowReassignDialog(true)}
                  >
                    <UserPlus className="h-4 w-4 mr-1" />
                    Reassign Agent
                  </Button>
                </>
              )}

              {['assigned', 'picked_up', 'in_transit'].includes(order.status) && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => onUpdateStatus(order.id, 'delivered')}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Mark as Delivered
                </Button>
              )}

              {order.status === 'pending' && (
                <>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => onUpdateStatus(order.id, 'confirmed')}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Confirm Order
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onUpdateStatus(order.id, 'cancelled')}
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Cancel Order
                  </Button>
                </>
              )}

              {order.status === 'confirmed' && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => onUpdateStatus(order.id, 'ready_for_pickup')}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <Package className="h-4 w-4 mr-1" />
                  Mark Ready for Pickup
                </Button>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Customer Information */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Customer Information
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium text-muted-foreground">Name:</span>
                    <span>{order.customer_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-muted-foreground">Email:</span>
                    <span>{order.customer_email}</span>
                  </div>
                  {order.customer_phone && (
                    <div className="flex justify-between">
                      <span className="font-medium text-muted-foreground">Phone:</span>
                      <span>{order.customer_phone}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Delivery Information */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Delivery Information
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium text-muted-foreground block mb-1">Address:</span>
                    <span className="text-sm">{order.delivery_address}</span>
                  </div>
                  {order.delivery_agent_name && (
                    <div className="flex justify-between">
                      <span className="font-medium text-muted-foreground">Agent:</span>
                      <span className="flex items-center gap-2">
                        <Truck className="h-4 w-4" />
                        {order.delivery_agent_name}
                      </span>
                    </div>
                  )}
                  {order.delivery_notes && (
                    <div>
                      <span className="font-medium text-muted-foreground block mb-1">Notes:</span>
                      <span className="text-sm">{order.delivery_notes}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Items ({order.items?.length || 0})
              </h3>
              <div className="space-y-2">
                {order.items?.map((item, index) => (
                  <div key={`dialog-${order.id}-item-${index}`} className="py-3 px-4 border rounded-lg border-l-4 border-l-green-500">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium">{item.product_name}</div>
                        <div className="text-sm text-muted-foreground">
                          {item.quantity} × {formatPrice(item.unit_price)} each
                        </div>
                        {(item.farmer_name || item.farmer_district) && (
                          <div className="flex items-center gap-1 text-sm text-green-600 mt-2">
                            <User className="h-3 w-3" />
                            <span className="font-medium">Farmer:</span>
                            <span>
                              {item.farmer_name && `${item.farmer_name}`}
                              {item.farmer_name && item.farmer_district && ', '}
                              {item.farmer_district && `${item.farmer_district} District`}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="font-semibold">{formatPrice(item.total_price)}</div>
                    </div>
                  </div>
                ))}
                
                {/* Order Summary */}
                <div className="border-t pt-4 mt-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total Amount:</span>
                    <span className="text-green-600">{formatPrice(order.total_amount)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            {order.payment_status && (
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Payment Information
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium text-muted-foreground">Status:</span>
                    <Badge variant={order.payment_status === 'paid' ? 'default' : 'destructive'}>
                      {order.payment_status}
                    </Badge>
                  </div>
                  {order.payment_method && (
                    <div className="flex justify-between">
                      <span className="font-medium text-muted-foreground">Method:</span>
                      <span>{order.payment_method}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Assignment Dialogs */}
      <AssignmentDialog
        isOpen={showAssignDialog}
        onClose={() => setShowAssignDialog(false)}
        deliveryAgents={deliveryAgents}
        selectedOrder={order}
        onAssign={(orderId, agentId) => {
          onAssignAgent(orderId, agentId);
          setShowAssignDialog(false);
        }}
        title="Assign Delivery Agent"
        districts={districts}
      />

      <AssignmentDialog
        isOpen={showReassignDialog}
        onClose={() => setShowReassignDialog(false)}
        deliveryAgents={deliveryAgents}
        selectedOrder={order}
        onAssign={(orderId, agentId) => {
          onReassignAgent(orderId, agentId);
          setShowReassignDialog(false);
        }}
        title="Reassign Delivery Agent"
        districts={districts}
      />
    </>
  );
}

function AssignmentDialog({ 
  isOpen, 
  onClose, 
  deliveryAgents, 
  selectedOrder, 
  onAssign, 
  title = "Assign Delivery Agent",
  districts = []
}) {
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  // Filter agents by district relevance
  const filteredAgents = selectedOrder 
    ? filterAgentsByDistrict(deliveryAgents, selectedOrder.district_id)
    : deliveryAgents;

  const handleAssign = async () => {
    if (selectedAgentId && selectedOrder && !isAssigning) {
      try {
        setIsAssigning(true);
        await onAssign(selectedOrder.id, selectedAgentId);
        setSelectedAgentId('');
        onClose(); // Close the dialog after successful assignment
      } catch (error) {
        console.error('Failed to assign agent:', error);
        // Don't close dialog on error so user can retry
      } finally {
        setIsAssigning(false);
      }
    }
  };

  // Reset selected agent when dialog opens/closes
  React.useEffect(() => {
    if (!isOpen) {
      setSelectedAgentId('');
    }
  }, [isOpen]);

  const renderAgentOption = (agent) => {
    const agentName = `${agent.first_name || ''} ${agent.last_name || ''}`.trim() || 'Unknown Agent';
    
    // Find district name
    const district = districts.find(d => d.id === agent.district_id);
    const districtName = district?.name || `District ID: ${agent.district_id || 'Not set'}`;

    return (
      <SelectItem 
        key={agent.id} 
        value={agent.id.toString()}
      >
        <div className="flex flex-col">
          <div className="font-medium">
            {agentName}
          </div>
          <div className="text-xs text-muted-foreground">
            {agent.email} • {districtName}
          </div>
        </div>
      </SelectItem>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {selectedOrder && (
            <div className="space-y-3">
              <div className="p-3 bg-muted/50 rounded-lg">
                <div className="text-sm font-medium">Customer Delivery:</div>
                <div className="text-sm text-muted-foreground">{selectedOrder.delivery_address}</div>
                {selectedOrder.district_id && (
                  <div className="text-xs text-muted-foreground mt-1">
                    Customer District: {districts.find(d => d.id === selectedOrder.district_id)?.name || `ID: ${selectedOrder.district_id}`}
                  </div>
                )}
              </div>
              
              {selectedOrder.items && selectedOrder.items.length > 0 && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="text-sm font-medium text-green-800 mb-2">Farmer Locations:</div>
                  <div className="space-y-1">
                    {selectedOrder.items
                      .filter((item, index, self) => 
                        item.farmer_district && 
                        self.findIndex(i => i.farmer_district === item.farmer_district) === index
                      )
                      .map((item, index) => (
                        <div key={index} className="text-xs text-green-700">
                          • {item.farmer_district} District
                          {item.farmer_name && ` (${item.farmer_name})`}
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium mb-2">
              Select Delivery Agent:
            </label>
            <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose an agent..." />
              </SelectTrigger>
              <SelectContent className="max-h-60">
                {filteredAgents.length > 0 ? (
                  filteredAgents.map((agent) => renderAgentOption(agent))
                ) : (
                  <div className="p-2 text-sm text-muted-foreground">
                    {selectedOrder ? 
                      'No delivery agents available in this district' : 
                      'No delivery agents available'
                    }
                  </div>
                )}
              </SelectContent>
            </Select>
            
            {selectedOrder && filteredAgents.length > 0 && (
              <div className="text-xs text-muted-foreground mt-1">
                Showing only agents from the same district
              </div>
            )}
            
            {selectedOrder && filteredAgents.length === 0 && (
              <div className="text-xs text-amber-600 mt-1">
                No delivery agents available in this district
              </div>
            )}
          </div>
          
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose} disabled={isAssigning}>
              Cancel
            </Button>
            <Button 
              onClick={handleAssign} 
              disabled={!selectedAgentId || isAssigning}
            >
              {isAssigning ? 'Assigning...' : 'Assign'}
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
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // Assignment dialog states
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showReassignDialog, setShowReassignDialog] = useState(false);
  const [selectedOrderForAssign, setSelectedOrderForAssign] = useState(null);

  // Auto-cancellation state
  const [expiredOrders, setExpiredOrders] = useState([]);
  const [isAutoCancelLoading, setIsAutoCancelLoading] = useState(false);
  const [showExpiredOrders, setShowExpiredOrders] = useState(false);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const [ordersResponse, agentsResponse, districtsResponse] = await Promise.all([
        orderService.getAllOrders(),
        userService.getDeliveryAgents(),
        metadataService.getDistricts()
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

      if (Array.isArray(districtsResponse)) {
        setDistricts(districtsResponse);
      } else if (districtsResponse?.data) {
        setDistricts(districtsResponse.data);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  // Load expired orders
  const loadExpiredOrders = async () => {
    try {
      const response = await orderService.getExpiredOrders();
      setExpiredOrders(response.expired_orders || []);
    } catch (error) {
      console.error('Error loading expired orders:', error);
      toast.error('Failed to load expired orders');
    }
  };

  // Trigger auto-cancellation
  const triggerAutoCancellation = async () => {
    setIsAutoCancelLoading(true);
    try {
      const response = await orderService.triggerAutoCancelExpiredOrders();
      toast.success(`Successfully cancelled ${response.cancelled_count} expired orders`);
      
      // Refresh orders and expired orders
      await Promise.all([loadOrders(), loadExpiredOrders()]);
    } catch (error) {
      console.error('Error triggering auto-cancellation:', error);
      toast.error('Failed to cancel expired orders');
    } finally {
      setIsAutoCancelLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    loadExpiredOrders();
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

  const performAssignment = async (orderId, agentId) => {
    try {
      await orderService.assignDeliveryAgent(orderId, agentId);
      toast.success('Delivery agent assigned successfully');
      loadOrders();
      return Promise.resolve(); // Return resolved promise on success
    } catch (error) {
      console.error('Error assigning agent:', error);
      toast.error('Failed to assign delivery agent');
      return Promise.reject(error); // Return rejected promise on error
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
      <SidebarLayout 
        title="Order Management" 
        subtitle="Manage orders and delivery assignments"
      >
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
    <SidebarLayout 
      title="Order Management" 
      subtitle="Manage orders and delivery assignments"
    >
      <div className="space-y-4">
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
            
            <Button 
              onClick={() => setShowExpiredOrders(!showExpiredOrders)} 
              variant="outline" 
              className="text-orange-600 border-orange-600 hover:bg-orange-50"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Expired ({expiredOrders.length})
            </Button>
            
            <Button 
              onClick={triggerAutoCancellation} 
              variant="outline" 
              className="text-red-600 border-red-600 hover:bg-red-50"
              disabled={isAutoCancelLoading}
            >
              <Zap className="h-4 w-4 mr-2" />
              {isAutoCancelLoading ? 'Cancelling...' : 'Auto Cancel'}
            </Button>
            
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

          {/* Expired Orders Section */}
          {showExpiredOrders && (
            <div className="mt-6 mb-6">
              <Card className="border-orange-200 bg-orange-50">
                <div className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-orange-600" />
                      <h3 className="font-semibold text-orange-900">
                        Expired Orders ({expiredOrders.length})
                      </h3>
                    </div>
                    <Button 
                      onClick={triggerAutoCancellation} 
                      variant="destructive"
                      size="sm"
                      disabled={isAutoCancelLoading || expiredOrders.length === 0}
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      {isAutoCancelLoading ? 'Cancelling...' : `Cancel ${expiredOrders.length} Orders`}
                    </Button>
                  </div>
                  
                  {expiredOrders.length === 0 ? (
                    <p className="text-orange-700">No expired orders found.</p>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm text-orange-700 mb-3">
                        These orders have been pending or failed for more than 1 hour and should be cancelled:
                      </p>
                      <div className="grid gap-2 max-h-60 overflow-y-auto">
                        {expiredOrders.map((order) => (
                          <div key={order.id} className="flex items-center justify-between p-3 bg-white rounded border">
                            <div className="flex items-center gap-3">
                              <div>
                                <div className="font-medium">Order #{order.id}</div>
                                <div className="text-sm text-gray-600">
                                  Customer: {order.customer_id} • Status: {order.status}
                                  {order.payment_status === 'failed' && ' • Payment Failed'}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-medium">${order.total_amount}</div>
                              <div className="text-sm text-red-600">
                                {order.minutes_elapsed} minutes elapsed
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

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
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {filteredOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onViewDetails={handleViewDetails}
                    onUnassignAgent={handleUnassignAgent}
                    onAssignAgent={handleAssignAgent}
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
        onAssignAgent={performAssignment}
        onReassignAgent={performAssignment}
        onUpdateStatus={handleUpdateStatus}
        deliveryAgents={deliveryAgents}
        districts={districts}
      />

      {/* Assignment Dialogs */}
      <AssignmentDialog
        isOpen={showAssignDialog}
        onClose={() => setShowAssignDialog(false)}
        deliveryAgents={deliveryAgents}
        selectedOrder={selectedOrderForAssign}
        onAssign={performAssignment}
        title="Assign Delivery Agent"
        districts={districts}
      />

      <AssignmentDialog
        isOpen={showReassignDialog}
        onClose={() => setShowReassignDialog(false)}
        deliveryAgents={deliveryAgents}
        selectedOrder={selectedOrderForAssign}
        onAssign={performAssignment}
        title="Reassign Delivery Agent"
        districts={districts}
      />
    </SidebarLayout>
  );
}