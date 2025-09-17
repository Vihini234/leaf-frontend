import api from '@/lib/api';

// Role mapping for frontend to backend
const ROLE_MAPPING = {
  admin: 1,
  customer: 2,
  farmer: 3,
  'delivery-agent': 4,
};

// Auth API endpoints
export const authService = {
  // Login user
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  // Register user
  register: async (userData) => {
    // Transform frontend data to match backend API format
    const backendData = {
      email: userData.email,
      password: userData.password,
      first_name: userData.firstName,
      last_name: userData.lastName,
      address: userData.address,
      district_id: userData.district_id,
      role_id: ROLE_MAPPING[userData.role] || 1, // Default to customer if role not found
      ...(userData.phone && { phone: userData.phone }), // Add phone if provided
    };

    const response = await api.post('/auth/register', backendData);
    return response.data;
  },

  // Logout user
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  // Refresh token
  refreshToken: async () => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      throw new Error('No user data found');
    }

    const user = JSON.parse(userData);
    if (!user.refresh_token) {
      throw new Error('No refresh token found');
    }

    const response = await api.post('/auth/refresh', {
      refresh_token: user.refresh_token,
    });
    return response.data;
  },

  // Send password reset email
  sendPasswordReset: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Verify reset token
  verifyResetToken: async (token) => {
    const response = await api.get(`/auth/verify-reset-token?token=${token}`);
    return response.data;
  },

  // Reset password with token
  resetPassword: async (data) => {
    const response = await api.post('/auth/reset-password', data);
    return response.data;
  },

  // Send email verification
  sendEmailVerification: async (email) => {
    const response = await api.post('/auth/send-verification', { email });
    return response.data;
  },

  // Verify email with token
  verifyEmail: async (token) => {
    const response = await api.get(`/auth/verify-email?token=${token}`);
    return response.data;
  },

  // Get email verification status
  getVerificationStatus: async (userId) => {
    const response = await api.get(`/auth/verification-status?user_id=${userId}`);
    return response.data;
  },

  // Resend email verification
  resendEmailVerification: async (userId) => {
    const response = await api.post('/auth/resend-verification', { user_id: userId });
    return response.data;
  },
};

export default authService;
