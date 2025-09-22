import { loadStripe } from '@stripe/stripe-js';
import api from '@/lib/api';

// Initialize Stripe (this should be done once and reused)
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export const paymentService = {
  // Get Stripe instance
  async getStripe() {
    return await stripePromise;
  },

  // Create payment intent on the backend
  async createPaymentIntent(orderData) {
    try {
      const response = await api.post('/payments/create-intent', {
        amount: Math.round(orderData.total_amount * 100), // Convert to cents
        currency: 'lkr', // Sri Lankan Rupees
        metadata: {
          customer_id: orderData.customer_id,
          order_items_count: orderData.items?.length || 0,
          delivery_address: orderData.delivery_address,
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  },

  // Confirm payment with Stripe
  async confirmPayment(stripe, elements) {
    try {
      const { error, paymentIntent: confirmedPayment } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment/success`,
        },
        redirect: 'if_required'
      });

      if (error) {
        throw new Error(error.message);
      }

      return confirmedPayment;
    } catch (error) {
      console.error('Error confirming payment:', error);
      throw error;
    }
  },

  // Verify payment status on backend
  async verifyPayment(paymentIntentId) {
    try {
      const response = await api.post('/payments/verify', {
        payment_intent_id: paymentIntentId
      });
      return response.data;
    } catch (error) {
      console.error('Error verifying payment:', error);
      throw error;
    }
  },

  // Create order after successful payment
  async createOrderAfterPayment(orderData, paymentIntentId) {
    try {
      const orderDataWithPayment = {
        ...orderData,
        payment_intent_id: paymentIntentId,
        payment_status: 'paid'
      };
      
      const response = await api.post('/orders/create-with-payment', orderDataWithPayment);
      return response.data;
    } catch (error) {
      console.error('Error creating order after payment:', error);
      throw error;
    }
  },

  // Handle payment success
  async handlePaymentSuccess(paymentIntentId, orderData) {
    try {
      // Verify payment first
      const paymentVerification = await this.verifyPayment(paymentIntentId);
      
      if (paymentVerification.success && paymentVerification.status === 'succeeded') {
        // Create order with payment confirmation
        const orderResult = await this.createOrderAfterPayment(orderData, paymentIntentId);
        return orderResult;
      } else {
        throw new Error('Payment verification failed');
      }
    } catch (error) {
      console.error('Error handling payment success:', error);
      throw error;
    }
  },

  // Format amount for display (convert cents to rupees)
  formatAmount(amountInCents) {
    return (amountInCents / 100).toFixed(2);
  },

  // Validate payment configuration
  isPaymentEnabled() {
    return import.meta.env.VITE_ENABLE_PAYMENTS === 'true' && 
           import.meta.env.VITE_STRIPE_PUBLIC_KEY;
  },

  // Calculate cancellation fees for an order
  async calculateCancellationFee(orderId) {
    try {
      const response = await api.get('/payments/calculate-cancellation-fee', {
        params: { order_id: orderId }
      });
      return response.data;
    } catch (error) {
      console.error('Error calculating cancellation fee:', error);
      throw error;
    }
  },

  // Process refund with cancellation fees
  async processRefund(orderId, reason = 'requested_by_customer', processedBy = null) {
    try {
      const response = await api.post('/payments/process-refund', {
        order_id: orderId,
        reason,
        processed_by: processedBy
      });
      return response.data;
    } catch (error) {
      console.error('Error processing refund:', error);
      throw error;
    }
  },

  // Get refund transaction details
  async getRefundDetails(refundTransactionId) {
    try {
      const response = await api.get(`/payments/refund/${refundTransactionId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting refund details:', error);
      throw error;
    }
  },

  // Admin: Get refund statistics
  async getRefundStatistics(filters = {}) {
    try {
      const response = await api.get('/admin/payments/refund-statistics', { params: filters });
      return response.data;
    } catch (error) {
      console.error('Error getting refund statistics:', error);
      throw error;
    }
  },

  // Admin: Get pending refunds
  async getPendingRefunds() {
    try {
      const response = await api.get('/admin/payments/pending-refunds');
      return response.data;
    } catch (error) {
      console.error('Error getting pending refunds:', error);
      throw error;
    }
  },

  // Admin: Get farmer payouts
  async getFarmerPayouts(farmerId = null, status = null) {
    try {
      const params = {};
      if (farmerId) params.farmer_id = farmerId;
      if (status) params.status = status;
      const response = await api.get('/admin/payments/farmer-payouts', { params });
      return response.data;
    } catch (error) {
      console.error('Error getting farmer payouts:', error);
      throw error;
    }
  },

  // Farmer: Get my payouts
  async getMyPayouts(status = null) {
    try {
      const params = {};
      if (status) params.status = status;
      const response = await api.get('/farmer/payments/my-payouts', { params });
      return response.data;
    } catch (error) {
      console.error('Error getting my payouts:', error);
      throw error;
    }
  },

  async getFarmerPayoutStats() {
    try {
      const response = await api.get('/farmer/payments/stats');
      return response.data;
    } catch (error) {
      console.error('Error getting farmer payout stats:', error);
      throw error;
    }
  }
};

export default paymentService;