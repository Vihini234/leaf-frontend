import { useState, useEffect, useCallback } from 'react';
import { useCart } from '@/lib/hooks/useCart';
import { useAuth } from '@/lib/hooks/useAuth';
import { paymentService, orderService, deliveryFeesService } from '@/lib/services';
import TopNavLayout from '@/components/layouts/TopNavLayout';
import PaymentProvider from '@/components/PaymentProvider';
import PaymentForm from '@/components/PaymentForm';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, ArrowLeft, CheckCircle, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function CheckoutPage() {
  const { t } = useTranslation();
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [loadingDeliveryFee, setLoadingDeliveryFee] = useState(false);

  // Autofill address from user on mount and when user changes
  useEffect(() => {
    if (user?.address) setAddress(user.address);
  }, [user?.address]);

  // Calculate delivery fee when cart items or user district changes
  const calculateDeliveryFee = useCallback(async () => {
    if (!user?.district_id || !cart.items.length) {
      setDeliveryFee(0);
      return;
    }

    setLoadingDeliveryFee(true);
    try {
      // Get unique farmer districts from cart items
      const farmerDistricts = [...new Set(cart.items.map(item => item.farmer_district_id).filter(Boolean))];
      
      if (farmerDistricts.length === 0) {
        setDeliveryFee(0);
        return;
      }

      // Calculate delivery fee from each unique farmer district to user district
      let totalDeliveryFee = 0;
      for (const farmerDistrictId of farmerDistricts) {
        const fee = await deliveryFeesService.getDeliveryFeeBetweenDistricts(farmerDistrictId, user.district_id);
        if (fee !== null) {
          totalDeliveryFee += parseFloat(fee);
        }
      }
      
      setDeliveryFee(totalDeliveryFee);
    } catch (error) {
      console.error('Error calculating delivery fee:', error);
      setDeliveryFee(0);
    } finally {
      setLoadingDeliveryFee(false);
    }
  }, [user?.district_id, cart.items]);

  useEffect(() => {
    calculateDeliveryFee();
  }, [calculateDeliveryFee]);

  // Prepare order data
  const orderData = {
    customer_id: user?.id,
    delivery_address: address,
    district_id: user?.district_id || null,
    total_amount: cart.total + deliveryFee,
    delivery_fee: deliveryFee,
    items: cart.items.map(item => ({
      product_id: item.product_id,
      farmer_id: item.farmer_id,
      quantity: item.quantity,
      unit_price: item.price,
      total_price: item.price * item.quantity,
      status: 'pending',
    })),
  };

  const handleProceedToPayment = () => {
    if (!user?.id) {
      setError('Please log in to continue');
      return;
    }
    if (!address.trim()) {
      setError('Delivery address is required');
      return;
    }
    if (!cart.items.length) {
      setError('Cart is empty');
      return;
    }
    
    setError('');
    // Payment form is now visible inline
  };

  const handlePaymentSuccess = async (paymentIntent) => {
    try {
      setPlacing(true);
      setError('');

      // Create order after successful payment
      const orderResult = await paymentService.handlePaymentSuccess(
        paymentIntent.id, 
        orderData
      );

      if (orderResult.success) {
        setOrderId(orderResult.order_id);
        setPaymentSuccess(true);
        clearCart();
        // Show success message
      } else {
        throw new Error(orderResult.message || 'Failed to create order');
      }
    } catch (err) {
      console.error('Error handling payment success:', err);
      setError(err.message || 'Failed to process order after payment');
    } finally {
      setPlacing(false);
    }
  };

  const handlePaymentError = (error) => {
    console.error('Payment error:', error);
    setError(error.message || 'Payment failed. Please try again.');
  };

  const handlePlaceOrder = async () => {
    // Fallback for when payments are disabled
    setPlacing(true);
    setError('');
    try {
      if (!user?.id) throw new Error('Not logged in');
      if (!address.trim()) throw new Error('Delivery address required');
      if (!cart.items.length) throw new Error('Cart is empty');

      const res = await orderService.createOrder({
        ...orderData,
        payment_status: 'pending'
      });
      
      if (res.data && res.data.success) {
        setOrderId(res.data.order_id);
        clearCart();
        setPaymentSuccess(true);
        // Show success message
      } else {
        setError(res.data?.message || 'Failed to place order');
      }
    } catch (err) {
      setError(err.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <TopNavLayout>
      {/* Step Indicator */}
      <div className="w-full flex justify-center py-4">
        <ol className="flex items-center w-full max-w-md mx-auto text-sm font-medium text-gray-500 dark:text-gray-400">
          <li className="flex-1 flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white">1</span>
            <span className="ml-2">Cart</span>
            <span className="flex-1 h-0.5 bg-blue-600 mx-2" />
          </li>
          <li className="flex-1 flex items-center gap-2">
            <span className={`flex items-center justify-center w-6 h-6 rounded-full ${
              step === 'review' ? 'bg-blue-600 text-white' : 'bg-gray-300'
            }`}>2</span>
            <span className="ml-2">Review</span>
            <span className={`flex-1 h-0.5 mx-2 ${
              step === 'payment' || step === 'success' ? 'bg-blue-600' : 'bg-gray-300'
            }`} />
          </li>
          <li className="flex-1 flex items-center gap-2">
            <span className={`flex items-center justify-center w-6 h-6 rounded-full ${
              step === 'payment' ? 'bg-blue-600 text-white' : 
              step === 'success' ? 'bg-green-600 text-white' : 'bg-gray-300'
            }`}>
              {step === 'success' ? <CheckCircle className="h-4 w-4" /> : '3'}
            </span>
            <span className="ml-2">Payment</span>
          </li>
        </ol>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header with back button */}
        <div className="flex items-center gap-3 mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => step === 'payment' ? setStep('review') : navigate(-1)}
            className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('back')}
          </Button>
          <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {step === 'review' && (t('checkout') || 'Checkout')}
            {step === 'payment' && (t('payment') || 'Payment')}
            {step === 'success' && (t('orderConfirmation') || 'Order Confirmed')}
          </h1>
        </div>

        {/* Review Step */}
        {step === 'review' && (
          <Card className="p-4 mb-6">
            <div className="mb-4">
              <label className="block mb-1 font-medium">{t('deliveryAddress') || 'Delivery Address'}</label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t('enterDeliveryAddress') || 'Enter delivery address'}
                className="w-full"
              />
            </div>
            
            <div className="mb-4">
              <span className="font-medium">{t('orderSummary') || 'Order Summary'}:</span>
              <ul className="mt-2 space-y-2">
                {cart.items.map(item => (
                  <li key={item.id} className="flex justify-between items-center">
                    <span>{item.name} x {item.quantity}</span>
                    <span>Rs. {(item.price * item.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              
              {/* Subtotal, Delivery Fee, and Total */}
              <div className="mt-4 space-y-2 border-t pt-3">
                <div className="flex justify-between text-sm">
                  <span>{t('subtotal') || 'Subtotal'}:</span>
                  <span>Rs. {cart.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>{t('deliveryFee') || 'Delivery Fee'}:</span>
                  <span>
                    {loadingDeliveryFee ? (
                      <Loader2 className="h-4 w-4 animate-spin inline" />
                    ) : (
                      `Rs. ${deliveryFee.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>{t('total') || 'Total'}:</span>
                  <span>Rs. {(cart.total + deliveryFee).toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            {error && <div className="text-red-600 mb-2">{error}</div>}
            
            {paymentService.isPaymentEnabled() ? (
              <Button 
                onClick={handleProceedToPayment} 
                disabled={!cart.items.length} 
                className="w-full mt-2"
              >
                <CreditCard className="mr-2 h-4 w-4" />
                {t('proceedToPayment') || 'Proceed to Payment'}
              </Button>
            ) : (
              <Button 
                onClick={handlePlaceOrder} 
                disabled={placing || !cart.items.length} 
                className="w-full mt-2"
              >
                {placing ? <Loader2 className="h-4 w-4 animate-spin" /> : t('placeOrder') || 'Place Order'}
              </Button>
            )}
          </Card>
        )}

        {/* Payment Step */}
        {step === 'payment' && (
          <Card className="p-6">
            <PaymentProvider
              orderData={orderData}
              onPaymentSuccess={handlePaymentSuccess}
              onPaymentError={handlePaymentError}
            >
              <PaymentForm
                amount={cart.total + deliveryFee}
                onPaymentSuccess={handlePaymentSuccess}
                onPaymentError={handlePaymentError}
                isProcessing={placing}
              />
            </PaymentProvider>
          </Card>
        )}

        {/* Success Step */}
        {step === 'success' && (
          <Card className="p-6 text-center">
            <div className="space-y-4">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto" />
              <h2 className="text-2xl font-bold text-green-600">
                {t('orderPlacedSuccessfully') || 'Order Placed Successfully!'}
              </h2>
              {orderId && (
                <p className="text-muted-foreground">
                  {t('orderNumber') || 'Order Number'}: #{orderId}
                </p>
              )}
              <p className="text-muted-foreground">
                {paymentSuccess 
                  ? (t('paymentConfirmedMessage') || 'Your payment has been confirmed and your order is being processed.')
                  : (t('orderConfirmedMessage') || 'Your order has been confirmed and is being processed.')
                }
              </p>
              <div className="flex gap-4 justify-center">
                <Button onClick={() => navigate('/customer/orders')}>
                  {t('viewOrders') || 'View Orders'}
                </Button>
                <Button variant="outline" onClick={() => navigate('/')}>
                  {t('continueShopping') || 'Continue Shopping'}
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </TopNavLayout>
  );
}
