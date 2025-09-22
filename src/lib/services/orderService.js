import api from '@/lib/api';

const orderService = {
  // Place a new order
  async createOrder(orderData) {
    return api.post('/orders', orderData);
  },

  // Get a single order by ID
  async getOrder(orderId) {
    return api.get(`/orders/${orderId}`);
  },

  // List orders for a customer
  async listOrders(customerId) {
    return api.get('/orders', { params: { customer_id: customerId } });
  },

  // Update order status - PUT /api/orders/{id}/status
  async updateOrderStatus(orderId, status) {
    const response = await api.put(`/orders/${orderId}/status`, { status });
    return response.data;
  },

  // Admin methods
  // Get all orders (Admin only) - GET /api/admin/orders
  async getAllOrders(filters = {}) {
    const response = await api.get('/admin/orders', { params: filters });
    return response.data.data || [];
  },

  // Get order by ID for admin (Admin only) - GET /api/admin/orders/{id}
  async getOrderByIdAdmin(orderId) {
    const response = await api.get(`/admin/orders/${orderId}`);
    return response.data;
  },

  // Update order status (Admin only) - PUT /api/admin/orders/{id}/status
  async updateOrderStatusAdmin(orderId, status) {
    const response = await api.put(`/admin/orders/${orderId}/status`, { status });
    return response.data;
  },

  // Assign delivery agent to order (Admin only) - PUT /api/admin/orders/{id}/assign
  async assignDeliveryAgent(orderId, deliveryAgentId) {
    const response = await api.put(`/admin/orders/${orderId}/assign`, {
      delivery_agent_id: deliveryAgentId
    });
    return response.data;
  },

  // Unassign delivery agent from order (Admin only) - PUT /api/admin/orders/{id}/unassign
  async unassignDeliveryAgent(orderId) {
    const response = await api.put(`/admin/orders/${orderId}/unassign`);
    return response.data;
  },

  // Transfer order to different delivery agent (Admin only) - PUT /api/admin/orders/{id}/transfer
  async transferDeliveryAgent(orderId, newDeliveryAgentId) {
    const response = await api.put(`/admin/orders/${orderId}/transfer`, {
      delivery_agent_id: newDeliveryAgentId
    });
    return response.data;
  },

  // Cancel order (Admin only) - PUT /api/admin/orders/{id}/cancel
  async cancelOrder(orderId, reason = '') {
    const response = await api.put(`/admin/orders/${orderId}/cancel`, { reason });
    return response.data;
  },

  // Get order statistics (Admin only) - GET /api/admin/orders/stats
  async getOrderStats() {
    const response = await api.get('/admin/orders/stats');
    return response.data.data || {};
  },

  // Get orders by status (Admin only) - GET /api/admin/orders?status={status}
  async getOrdersByStatus(status) {
    const response = await api.get('/admin/orders', { params: { status } });
    return response.data.data || [];
  },

  // Get order timeline (Admin only) - GET /api/admin/orders/{id}/timeline
  async getOrderTimeline(orderId) {
    const response = await api.get(`/admin/orders/${orderId}/timeline`);
    return response.data.data || [];
  },

  // Delivery Agent methods
  // Get orders assigned to delivery agent - GET /api/delivery-agent/orders
  async getDeliveryAgentOrders(deliveryAgentId) {
    const response = await api.get(`/delivery-agent/orders`, {
      params: { delivery_agent_id: deliveryAgentId }
    });
    return response.data;
  },

  // Customer methods
  // Cancel order by customer - PUT /api/orders/{id}/cancel-by-customer
  async cancelOrderByCustomer(orderId, reason = '') {
    try {
      const response = await api.put(`/orders/${orderId}/cancel-by-customer`, {
        reason: reason || 'Cancelled by customer'
      });
      return {
        success: true,
        data: response.data.data,
        message: response.data.message || 'Order cancelled successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to cancel order',
        error: error.response?.data
      };
    }
  },

  // Check if order can be cancelled
  canCancelOrder(order) {
    if (!order) return { canCancel: false, reason: 'Order not found' };
    
    const cancellableStatuses = ['pending', 'ready_for_pickup', 'assigned'];
    
    if (order.status === 'cancelled') {
      return { canCancel: false, reason: 'Order is already cancelled' };
    }
    
    if (order.status === 'delivered') {
      return { canCancel: false, reason: 'Order has already been delivered' };
    }
    
    if (order.status === 'picked_up') {
      return { canCancel: false, reason: 'Order has been picked up and is in transit' };
    }
    
    if (order.status === 'in_transit') {
      return { canCancel: false, reason: 'Order is currently in transit' };
    }
    
    if (!cancellableStatuses.includes(order.status)) {
      return { canCancel: false, reason: 'Order cannot be cancelled in current status' };
    }
    
    return { canCancel: true, reason: null };
  },

  // Get refund status display text
  getRefundStatusText(refundStatus) {
    const statusMap = {
      'pending': 'Refund Pending',
      'processed': 'Refund Processed',
      'failed': 'Refund Failed',
      'cancelled': 'Refund Cancelled'
    };
    return statusMap[refundStatus] || 'Unknown Status';
  },

  // Get order status display text with cancellation info
  getOrderStatusText(order) {
    const statusMap = {
      'pending': 'Pending',
      'ready_for_pickup': 'Ready for Pickup',
      'assigned': 'Assigned to Delivery Agent',
      'picked_up': 'Picked Up',
      'in_transit': 'In Transit',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled'
    };
    
    let statusText = statusMap[order.status] || order.status;
    
    if (order.status === 'cancelled' && order.refund_status) {
      statusText += ` (${this.getRefundStatusText(order.refund_status)})`;
    }
    
    return statusText;
  },

  // Auto-cancellation methods (Admin only)
  // Get expired orders that should be auto-cancelled
  async getExpiredOrders() {
    const response = await api.get('/admin/orders/expired');
    return response.data;
  },

  // Manually trigger auto-cancellation of expired orders
  async triggerAutoCancelExpiredOrders() {
    const response = await api.post('/admin/orders/auto-cancel-expired');
    return response.data;
  },

  // Farmer item-level management methods
  // Cancel individual order item by farmer
  async cancelOrderItem(itemId, reason = 'Out of stock') {
    const response = await api.put(`/farmer/order-items/${itemId}/cancel`, { reason });
    return response.data;
  },

  // Update order item status by farmer
  async updateOrderItemStatus(itemId, status) {
    const response = await api.put(`/farmer/order-items/${itemId}/status`, { status });
    return response.data;
  },
};

export default orderService;
