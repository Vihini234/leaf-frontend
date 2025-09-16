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
  async getAllOrders() {
    const response = await api.get('/admin/orders');
    return response.data.data || [];
  },

  // Assign delivery agent to order (Admin only) - PUT /api/admin/orders/{id}/assign
  async assignDeliveryAgent(orderId, deliveryAgentId) {
    const response = await api.put(`/admin/orders/${orderId}/assign`, {
      delivery_agent_id: deliveryAgentId
    });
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

  // Delivery Agent methods
  // Get orders assigned to delivery agent - GET /api/delivery-agent/orders
  async getDeliveryAgentOrders(deliveryAgentId) {
    const response = await api.get(`/delivery-agent/orders`, {
      params: { delivery_agent_id: deliveryAgentId }
    });
    return response.data;
  },
};

export default orderService;
