import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';
import PaymentForm from './PaymentForm';
import { paymentService } from '@/lib/services';

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export function PaymentProvider({ 
  orderData, 
  onPaymentSuccess, 
  onPaymentError,
  children 
}) {
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Validate order data first
    if (!orderData || !orderData.total_amount) {
      setError('Invalid order data');
      setLoading(false);
      return;
    }

    // Create payment intent when component mounts
    const createPaymentIntent = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log('Creating payment intent for order:', orderData);
        const response = await paymentService.createPaymentIntent(orderData);
        
        if (response.success && response.client_secret) {
          // Set all payment data at once to avoid re-renders
          setPaymentData({
            clientSecret: response.client_secret,
            amount: orderData.total_amount
          });
        } else {
          throw new Error(response.message || 'Failed to initialize payment');
        }
      } catch (err) {
        console.error('Error creating payment intent:', err);
        setError(err.message || 'Failed to initialize payment');
      } finally {
        setLoading(false);
      }
    };

    createPaymentIntent();
  }, [orderData]); // Re-run when orderData changes

  // Don't render Elements until we have stable payment data
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-muted-foreground">Initializing payment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <div className="space-y-2">
            <p>{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="text-sm underline"
            >
              Try refreshing the page
            </button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  if (!paymentData?.clientSecret) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Payment could not be initialized. Please try again.
        </AlertDescription>
      </Alert>
    );
  }

  // Check if payments are enabled
  if (!paymentService.isPaymentEnabled()) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Payment processing is currently unavailable. Please contact support.
        </AlertDescription>
      </Alert>
    );
  }

  const options = {
    clientSecret: paymentData.clientSecret,
    appearance: {
      theme: 'stripe',
      variables: {
        colorPrimary: '#0570de',
        colorBackground: '#ffffff',
        colorText: '#30313d',
        colorDanger: '#df1b41',
        fontFamily: 'Inter, system-ui, sans-serif',
        spacingUnit: '4px',
        borderRadius: '6px',
      },
    },
    loader: 'auto',
  };

  return (
    <Elements options={options} stripe={stripePromise}>
      {children || (
        <PaymentForm
          amount={paymentData.amount}
          onPaymentSuccess={onPaymentSuccess}
          onPaymentError={onPaymentError}
        />
      )}
    </Elements>
  );
}

export default PaymentProvider;