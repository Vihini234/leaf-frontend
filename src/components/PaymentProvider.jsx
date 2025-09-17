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
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Create payment intent when component mounts
    const createPaymentIntent = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await paymentService.createPaymentIntent(orderData);
        
        if (response.success) {
          setClientSecret(response.client_secret);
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

    if (orderData && orderData.total_amount) {
      createPaymentIntent();
    }
  }, [orderData]);

  const options = {
    clientSecret,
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

  // Show loading state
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

  // Show error state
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

  return (
    <Elements options={options} stripe={stripePromise}>
      {children || (
        <PaymentForm
          amount={orderData.total_amount}
          onPaymentSuccess={onPaymentSuccess}
          onPaymentError={onPaymentError}
        />
      )}
    </Elements>
  );
}

export default PaymentProvider;