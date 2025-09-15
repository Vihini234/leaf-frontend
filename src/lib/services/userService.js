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
  getAllUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data.data || [];
  },
};

export default userService;
