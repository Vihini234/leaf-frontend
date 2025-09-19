import { useState, useEffect } from 'react';
import { useStripe, useElements, PaymentElement, AddressElement } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CreditCard, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function PaymentForm({ 
  amount, 
  onPaymentSuccess, 
  onPaymentError, 
  isProcessing = false,
  disabled = false 
}) {
  const { t } = useTranslation();
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [elementsReady, setElementsReady] = useState(false);

  // Track when Elements are ready to prevent early submissions
  useEffect(() => {
    if (stripe && elements) {
      setElementsReady(true);
    }
  }, [stripe, elements]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements || !elementsReady) {
      setError('Payment system is still loading. Please wait a moment and try again.');
      return;
    }

    if (isProcessing || processing) return;

    setProcessing(true);
    setError(null);

    try {
      // Confirm the payment
      const { error: submitError } = await elements.submit();
      if (submitError) {
        throw new Error(submitError.message);
      }

      const { error: paymentError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment/success`,
        },
        redirect: 'if_required'
      });

      if (paymentError) {
        throw new Error(paymentError.message);
      }

      if (paymentIntent.status === 'succeeded') {
        onPaymentSuccess(paymentIntent);
      } else {
        throw new Error(`Payment ${paymentIntent.status}. Please try again.`);
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError(err.message || 'An unexpected error occurred');
      onPaymentError(err);
    } finally {
      setProcessing(false);
    }
  };

  const isSubmitDisabled = !stripe || !elements || !elementsReady || processing || isProcessing || disabled;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Payment Element */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
            <CreditCard className="h-5 w-5" />
            {t('paymentDetails') || 'Payment Details'}
          </h3>
          
          <div className="border rounded-md p-4 bg-background">
            <PaymentElement 
              options={{
                layout: 'tabs',
                paymentMethodOrder: ['card', 'google_pay', 'apple_pay']
              }}
              onReady={() => {
                console.log('PaymentElement ready');
              }}
              onLoadError={(error) => {
                console.error('PaymentElement load error:', error);
                setError('Failed to load payment form. Please refresh and try again.');
              }}
            />
          </div>
        </div>

        {/* Billing Address */}
        <div>
          <h4 className="text-md font-medium mb-2">
            {t('billingAddress') || 'Billing Address'}
          </h4>
          <div className="border rounded-md p-4 bg-background">
            <AddressElement 
              options={{ 
                mode: 'billing',
                allowedCountries: ['LK'], // Sri Lanka only
                autocomplete: {
                  mode: 'disabled', // Disable autocomplete for testing
                }
              }}
              onReady={() => {
                console.log('AddressElement ready');
              }}
              onLoadError={(error) => {
                console.error('AddressElement load error:', error);
                setError('Failed to load address form. Please refresh and try again.');
              }}
            />
          </div>
        </div>
      </div>

      {/* Amount Display */}
      <div className="bg-muted p-4 rounded-md">
        <div className="flex justify-between items-center">
          <span className="font-medium">{t('totalAmount') || 'Total Amount'}:</span>
          <span className="text-lg font-bold">
            Rs. {typeof amount === 'number' ? amount.toFixed(2) : amount}
          </span>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Submit Button */}
      <Button 
        type="submit" 
        disabled={isSubmitDisabled}
        className="w-full h-12 text-lg"
        size="lg"
      >
        {(processing || isProcessing) ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            {t('processingPayment') || 'Processing Payment...'}
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-5 w-5" />
            {t('payNow') || 'Pay Now'} Rs. {typeof amount === 'number' ? amount.toFixed(2) : amount}
          </>
        )}
      </Button>

      {/* Security Notice */}
      <div className="text-sm text-muted-foreground text-center">
        <p>{t('paymentSecurityNotice') || 'Your payment information is secure and encrypted.'}</p>
      </div>
    </form>
  );
}

export default PaymentForm;