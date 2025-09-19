import { useState, useEffect, useCallback } from 'react';
import { useCart } from '@/lib/hooks/useCart';
import { useAuth } from '@/lib/hooks/useAuth';
import { paymentService, orderService, deliveryFeesService } from '@/lib/services';
import TopNavLayout from '@/components/layouts/TopNavLayout';
import PaymentProvider from '@/components/PaymentProvider';
import PaymentForm from '@/components/PaymentForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, CheckCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function CheckoutPage() {
  const { t } = useTranslation();
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [loadingDeliveryFee, setLoadingDeliveryFee] = useState(false);
  const [districts, setDistricts] = useState([]);
  const [deliveryDetails, setDeliveryDetails] = useState([]);

  // Autofill address from user on mount and when user changes
  useEffect(() => {
    if (user?.address) setAddress(user.address);
  }, [user?.address]);

  // Fetch districts on component mount
  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        const response = await deliveryFeesService.getDistricts();
        if (response.success) {
          setDistricts(response.data);
        }
      } catch (error) {
        console.error('Error fetching districts:', error);
      }
    };
    fetchDistricts();
  }, []);

  // Calculate delivery fee when cart items or user district changes
  const calculateDeliveryFee = useCallback(async () => {
    if (!user?.district_id || !cart.items.length || !districts.length) {
      // Use delivery fee from cart page if available
      const fallbackFee = location.state?.calculatedDeliveryFee || 0;
      setDeliveryFee(fallbackFee);
      setDeliveryDetails([]);
      console.log('Using fallback delivery fee from cart page:', fallbackFee);
      return;
    }

    setLoadingDeliveryFee(true);
    try {
      // Get unique farmer districts from cart items
      const farmerDistricts = [...new Set(cart.items.map(item => item.farmer_district_id).filter(Boolean))];
      
      console.log('Checkout: Calculating delivery fee for farmer districts:', {
        farmerDistricts,
        userDistrictId: user.district_id,
        cartItems: cart.items.map(item => ({ 
          name: item.name, 
          farmer_district_id: item.farmer_district_id,
          farmer_name: item.farmer_name 
        }))
      });
      
      if (farmerDistricts.length === 0) {
        const fallbackFee = location.state?.calculatedDeliveryFee || 0;
        setDeliveryFee(fallbackFee);
        setDeliveryDetails([]);
        console.warn('Checkout: No farmer districts found, using fallback fee:', fallbackFee);
        return;
      }

      // Calculate delivery fee and details from each unique farmer district to user district
      let totalDeliveryFee = 0;
      const details = [];
      
      for (const farmerDistrictId of farmerDistricts) {
        const fee = await deliveryFeesService.getDeliveryFeeBetweenDistricts(farmerDistrictId, user.district_id);
        if (fee !== null) {
          totalDeliveryFee += parseFloat(fee);
          console.log(`Checkout: Delivery fee from district ${farmerDistrictId} to ${user.district_id}: Rs. ${fee}`);
          
          // Find district names
          const fromDistrict = districts.find(d => d.id === farmerDistrictId);
          const toDistrict = districts.find(d => d.id === user.district_id);
          
          details.push({
            fromDistrictId: farmerDistrictId,
            toDistrictId: user.district_id,
            fromDistrictName: fromDistrict?.name || 'Unknown',
            toDistrictName: toDistrict?.name || 'Unknown',
            fee: parseFloat(fee)
          });
        } else {
          console.warn(`Checkout: No delivery fee found for route: ${farmerDistrictId} -> ${user.district_id}`);
        }
      }
      
      setDeliveryFee(totalDeliveryFee);
      setDeliveryDetails(details);
      console.log('Checkout: Total delivery fee calculated:', totalDeliveryFee);
    } catch (error) {
      console.error('Error calculating delivery fee:', error);
      setDeliveryFee(0);
      setDeliveryDetails([]);
    } finally {
      setLoadingDeliveryFee(false);
    }
  }, [user?.district_id, cart.items, districts, location.state?.calculatedDeliveryFee]);

  useEffect(() => {
    calculateDeliveryFee();
  }, [calculateDeliveryFee]);

  // Prepare customer data for auto-filling billing address
  const customerData = user ? {
    first_name: user.first_name,
    last_name: user.last_name,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    city: user.city,
    state: user.state,
    district_name: districts.find(d => d.id === user.district_id)?.name,
    postal_code: user.postal_code,
    zip: user.zip
  } : null;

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
      if (!address) throw new Error('Delivery address required');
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
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-green-600 text-white">✓</span>
            <span className="ml-2">Cart</span>
            <span className="flex-1 h-0.5 bg-green-600 mx-2" />
          </li>
          <li className="flex-1 flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white">2</span>
            <span className="ml-2">Checkout</span>
          </li>
        </ol>
      </div>
      <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900/50">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <ArrowLeft className="h-4 w-4" />
              {t('back')}
            </Button>
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {paymentSuccess ? (t('orderConfirmation') || 'Order Confirmed') : (t('checkout') || 'Checkout')}
              </h1>
              {!paymentSuccess && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {t('reviewAndPay') || 'Review your order and complete payment'}
                </p>
              )}
            </div>
          </div>
        </div>

        {paymentSuccess ? (
          /* Success Message */
          <div className="flex items-center justify-center min-h-[60vh]">
            <Card className="w-full max-w-md mx-auto shadow-lg border-0 bg-white dark:bg-gray-800">
              <CardContent className="pt-12 pb-12 px-8 text-center">
                <div className="space-y-4">
                  <CheckCircle className="h-20 w-20 text-green-500 mx-auto" />
                  <h2 className="text-2xl font-bold text-green-700 dark:text-green-400">
                    {t('orderPlaced') || 'Order Placed Successfully!'}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {t('orderConfirmationMessage') || 'Thank you for your order. Your order ID is:'} #{orderId}
                  </p>
                  <div className="space-y-2 pt-4">
                    <Button onClick={() => navigate('/customer/orders')} className="w-full py-3 text-base font-medium" size="lg">
                      {t('viewOrders') || 'View My Orders'}
                    </Button>
                    <Button variant="outline" onClick={() => navigate('/')} className="w-full py-3 text-base border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700" size="lg">
                      {t('continueShopping') || 'Continue Shopping'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Checkout Form */
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            {/* Left: Address & Payment */}
            <div className="xl:col-span-3 space-y-6">
              {/* Delivery Address */}
              <Card className="shadow-sm border-0 bg-white dark:bg-gray-800">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl text-gray-900 dark:text-gray-100">
                    {t('deliveryAddress') || 'Delivery Address'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Delivery to:</p>
                    <p className="font-medium text-gray-900 dark:text-gray-100">{address || 'No address provided'}</p>
                    {user?.district_id && districts.length > 0 && (
                      <p className="text-sm text-gray-500 mt-1">
                        District: {districts.find(d => d.id === user.district_id)?.name || 'Unknown'}
                      </p>
                    )}
                  </div>
                  
                  {/* Delivery Details */}
                  {deliveryDetails.length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-sm font-medium mb-3 text-gray-900 dark:text-gray-100">{t('deliveryDetails') || 'Delivery Details'}</h4>
                      <div className="space-y-2">
                        {deliveryDetails.map((detail, index) => (
                          <div key={index} className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm border border-blue-200 dark:border-blue-800">
                            <span className="text-gray-700 dark:text-gray-300">
                              From <strong>{detail.fromDistrictName}</strong> to <strong>{detail.toDistrictName}</strong>
                            </span>
                            <span className="font-semibold text-blue-600 dark:text-blue-400">Rs. {detail.fee.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Payment Section */}
              <Card className="shadow-sm border-0 bg-white dark:bg-gray-800">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl text-gray-900 dark:text-gray-100">
                    {t('payment') || 'Payment'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {paymentService.isPaymentEnabled() ? (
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
                        customerData={customerData}
                      />
                    </PaymentProvider>
                  ) : (
                    <Button 
                      onClick={handlePlaceOrder} 
                      disabled={placing || !cart.items.length || !address} 
                      className="w-full py-3 text-base font-semibold bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
                      size="lg"
                    >
                      {placing ? <Loader2 className="h-4 w-4 animate-spin" /> : t('placeOrder') || 'Place Order'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right: Order Summary */}
            <div className="xl:col-span-1">
              <div className="sticky top-6">
                <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-xl text-gray-900 dark:text-gray-100">
                      {t('orderSummary') || 'Order Summary'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Items */}
                    <div className="space-y-3">
                      {cart.items.map(item => (
                        <div key={item.id} className="flex justify-between items-center text-sm py-2">
                          <span className="text-gray-600 dark:text-gray-400">{item.name} x {item.quantity}</span>
                          <span className="font-medium text-gray-900 dark:text-gray-100">Rs. {(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    
                    <hr className="border-gray-200 dark:border-gray-600" />
                    
                    {/* Totals */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2">
                        <span className="text-gray-600 dark:text-gray-400">{t('subtotal') || 'Subtotal'}:</span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">Rs. {cart.total.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-gray-600 dark:text-gray-400">{t('deliveryFee') || 'Delivery Fee'}:</span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {loadingDeliveryFee ? (
                            <Loader2 className="h-4 w-4 animate-spin inline" />
                          ) : (
                            `Rs. ${deliveryFee.toFixed(2)}`
                          )}
                        </span>
                      </div>
                    </div>
                    
                    <hr className="border-gray-200 dark:border-gray-600" />
                    
                    {/* Total */}
                    <div className="flex justify-between items-center py-3 bg-gray-50 dark:bg-gray-700/50 px-4 rounded-lg">
                      <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('total') || 'Total'}:</span>
                      <span className="text-xl font-bold text-blue-600 dark:text-blue-400">Rs. {(cart.total + deliveryFee).toFixed(2)}</span>
                    </div>

                    {error && (
                      <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                        <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
                      </div>
                    )}
                    
                    {/* Additional Info */}
                    <div className="text-xs text-gray-500 dark:text-gray-400 pt-4 space-y-2 border-t border-gray-200 dark:border-gray-600">
                      <div className="flex items-center gap-2">
                        <span className="w-1 h-1 bg-green-500 rounded-full"></span>
                        <span>{t('secureCheckout') || 'Secure checkout'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-1 h-1 bg-purple-500 rounded-full"></span>
                        <span>{t('supportAvailable') || '24/7 support available'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    </TopNavLayout>
  );
}