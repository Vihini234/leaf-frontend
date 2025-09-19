import { useState, useEffect, useMemo } from 'react';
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
  disabled = false,
  customerData = null
}) {
  const { t } = useTranslation();
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [elementsReady, setElementsReady] = useState(false);
  const [addressComplete, setAddressComplete] = useState(false);

  // Prepare default address from customer data
  const defaultAddress = useMemo(() => {
    if (!customerData) return null;
    
    // Only include fields that have actual values (not empty strings)
    const name = [customerData.first_name, customerData.last_name].filter(Boolean).join(' ') || 
                 customerData.name || '';
    const email = customerData.email || '';
    const line1 = customerData.address || '';
    const city = customerData.city || '';
    const state = customerData.state || customerData.district_name || '';
    const postal_code = customerData.postal_code || customerData.zip || '';
    
    // Build address object with only non-empty values
    const address = {
      country: 'LK' // Sri Lanka ISO code (required)
    };
    
    if (line1) address.line1 = line1;
    if (city) address.city = city;
    if (state) address.state = state;
    if (postal_code) address.postal_code = postal_code;
    
    // Build the final default values object
    const defaultValues = {};
    if (name) defaultValues.name = name;
    if (email) defaultValues.email = email;
    if (Object.keys(address).length > 1) defaultValues.address = address; // Only include if more than just country
    
    return Object.keys(defaultValues).length > 0 ? defaultValues : null;
  }, [customerData]);

  // Use defaultAddress if it has any valid data
  const validDefaultAddress = useMemo(() => {
    return defaultAddress;
  }, [defaultAddress]);

  // Debug logging
  useEffect(() => {
    if (customerData) {
      console.log('Customer data received:', customerData);
      console.log('Prepared default address:', defaultAddress);
      console.log('Address validation result:', {
        hasName: defaultAddress?.name,
        hasLine1: defaultAddress?.address?.line1,
        hasEmail: defaultAddress?.email,
        hasCity: defaultAddress?.address?.city,
        hasState: defaultAddress?.address?.state,
        isValid: !!validDefaultAddress
      });
    }
  }, [customerData, defaultAddress, validDefaultAddress]);

  // Track when Elements are ready to prevent early submissions
  useEffect(() => {
    if (stripe && elements) {
      setElementsReady(true);
      console.log('Stripe Elements are ready');
    }
  }, [stripe, elements]);

  // Add error boundary for Stripe errors
  useEffect(() => {
    const handleError = (event) => {
      if (event.error && event.error.message && event.error.message.includes('validation.phone')) {
        console.error('Stripe phone validation error detected:', event.error);
        setError('Payment form configuration error. Please refresh the page.');
      }
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements || !elementsReady) {
      setError('Payment system is still loading. Please wait a moment and try again.');
      return;
    }

    if (!addressComplete) {
      setError('Please complete all required billing address fields before proceeding.');
      return;
    }

    if (isProcessing || processing) return;

    setProcessing(true);
    setError(null);

    try {
      // Confirm the payment
      const { error: submitError } = await elements.submit();
      if (submitError) {
        console.error('Elements submit error:', submitError);
        // Handle specific Stripe validation errors
        if (submitError.type === 'validation_error') {
          // Check if it's an address-related error
          if (submitError.message.includes('incomplete') || submitError.message.includes('address')) {
            throw new Error(`Please complete all required address fields. ${submitError.message}`);
          }
          throw new Error(`Please complete all required fields: ${submitError.message}`);
        }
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
        // Handle specific payment errors
        if (paymentError.type === 'validation_error') {
          throw new Error(`Payment validation failed: ${paymentError.message}`);
        }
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
            {validDefaultAddress && (
              <span className="ml-2 text-sm text-green-600 font-normal">
                {t('autoFilledFromProfile') || '(Auto-filled from your profile)'}
              </span>
            )}
          </h4>
          <div className="border rounded-md p-4 bg-background">
            <AddressElement 
              options={{ 
                mode: 'billing',
                allowedCountries: ['LK'],
                defaultValues: validDefaultAddress
              }}
              onReady={() => {
                console.log('AddressElement ready with config:', {
                  defaultValues: validDefaultAddress,
                  mode: 'billing',
                  allowedCountries: ['LK']
                });
              }}
              onLoadError={(error) => {
                console.error('AddressElement load error:', error);
                setError('Failed to load address form. Please refresh and try again.');
              }}
              onChange={(event) => {
                console.log('AddressElement onChange:', {
                  complete: event.complete,
                  empty: event.empty,
                  error: event.error
                });
                
                setAddressComplete(event.complete);
                
                if (event.error) {
                  console.log('AddressElement validation error:', event.error);
                }
                if (event.complete) {
                  console.log('AddressElement is complete');
                } else {
                  console.log('AddressElement is incomplete');
                }
              }}
            />
          </div>
          {validDefaultAddress ? (
            <p className="text-xs text-muted-foreground mt-2">
              {t('billingAddressNote') || 'Your billing address has been pre-filled from your profile. You can edit it if needed.'}
            </p>
          ) : customerData ? (
            <p className="text-xs text-orange-600 mt-2">
              {t('incompleteProfileNote') || 'Please complete your billing address below. Some fields could not be auto-filled from your profile.'}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground mt-2">
              {t('fillBillingAddress') || 'Please fill in your billing address information.'}
            </p>
          )}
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