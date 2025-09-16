import api from '@/lib/api';

// User profile API endpoints matching the backend specifications
export const userService = {
  // Get current user profile - GET /api/profile
  getProfile: async () => {
    const response = await api.get('/profile');
    return response.data;
  },

  // Update user profile - PUT /api/profile
  updateProfile: async (profileData) => {
    const response = await api.put('/profile', profileData);
    return response.data;
  },

  // Change password - POST /api/profile/change-password
  changePassword: async (passwordData) => {
    const response = await api.post('/profile/change-password', passwordData);
    return response.data;
  },

  // Delete/Deactivate account - DELETE /api/profile
  deleteAccount: async (password) => {
    const response = await api.delete('/profile', {
      data: { password }
    });
    return response.data;
  },

  // Get all delivery agents (Admin only) - GET /api/admin/delivery-agents
  getDeliveryAgents: async () => {
    const response = await api.get('/admin/delivery-agents');
    return response.data.data || [];
  },

  // Get all users (Admin only) - GET /api/admin/users
  getAllUsers: async (filters = {}) => {
    const response = await api.get('/admin/users', { params: filters });
    return response.data;
  },

  // Get user by ID (Admin only) - GET /api/admin/users/{id}
  getUserById: async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
  },

  // Create new user (Admin only) - POST /api/admin/users
  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData);
    return response.data;
  },

  // Update user (Admin only) - PUT /api/admin/users/{id}
  updateUser: async (userId, userData) => {
    const response = await api.put(`/admin/users/${userId}`, userData);
    return response.data;
  },

  // Activate user (Admin only) - PUT /api/admin/users/{id}/activate
  activateUser: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/activate`);
    return response.data;
  },

  // Deactivate user (Admin only) - PUT /api/admin/users/{id}/deactivate
  deactivateUser: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/deactivate`);
    return response.data;
  },

  // Delete user (Admin only) - DELETE /api/admin/users/{id}
  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },

  // Get users by role (Admin only) - GET /api/admin/users?role={role}
  getUsersByRole: async (role) => {
    const response = await api.get('/admin/users', { params: { role } });
    return response.data.data || [];
  },

  // Get user statistics (Admin only) - GET /api/admin/users/stats
  getUserStats: async () => {
    const response = await api.get('/admin/users/stats');
    return response.data;
  },
};

export default userService;
