import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { 
  AlertCircle, 
  Clock, 
  DollarSign, 
  Loader2, 
  Calculator,
  Receipt,
  Users,
  TrendingDown
} from 'lucide-react';
import { useCurrency } from '@/lib/currency';
import paymentService from '@/lib/services/paymentService';
import { orderService } from '@/lib/services';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

export default function OrderCancellationDialog({ 
  isOpen, 
  onClose, 
  order, 
  onCancellationSuccess 
}) {
  const { t } = useTranslation();
  const { formatCurrency } = useCurrency();
  
  const [cancellationData, setCancellationData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [reason, setReason] = useState('');
  const [step, setStep] = useState('preview'); // 'preview', 'confirm', 'processing'

  useEffect(() => {
    if (isOpen && order) {
      calculateCancellationFee();
    }
  }, [isOpen, order]);

  const calculateCancellationFee = async () => {
    if (!order?.id) return;
    
    try {
      setCalculating(true);
      const response = await paymentService.calculateCancellationFee(order.id);
      
      if (response.success) {
        setCancellationData(response.data);
      } else {
        toast.error(response.message || 'Failed to calculate cancellation fee');
      }
    } catch (error) {
      console.error('Error calculating cancellation fee:', error);
      toast.error('Failed to calculate cancellation fee');
    } finally {
      setCalculating(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order?.id || !cancellationData?.validation?.allowed) return;
    
    try {
      setLoading(true);
      setStep('processing');
      
      const response = await orderService.cancelOrderByCustomer(
        order.id, 
        reason || 'requested_by_customer'
      );
      
      if (response.success) {
        toast.success('Order cancelled successfully');
        onCancellationSuccess?.(response.data);
        onClose();
      } else {
        toast.error(response.message || 'Failed to cancel order');
        setStep('confirm');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error('Failed to cancel order');
      setStep('confirm');
    } finally {
      setLoading(false);
    }
  };

  const resetDialog = () => {
    setStep('preview');
    setReason('');
    setCancellationData(null);
  };

  const handleClose = () => {
    resetDialog();
    onClose();
  };

  if (!order) return null;

  const renderCancellationPreview = () => {
    if (calculating) {
      return (
        <div className="flex flex-col items-center justify-center py-8 space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-gray-500">Calculating cancellation fees...</p>
        </div>
      );
    }

    if (!cancellationData) {
      return (
        <div className="flex flex-col items-center justify-center py-8 space-y-4">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-sm text-gray-500">Failed to load cancellation details</p>
          <Button variant="outline" onClick={calculateCancellationFee}>
            Try Again
          </Button>
        </div>
      );
    }

    const { breakdown, validation } = cancellationData;

    if (!validation.allowed) {
      return (
        <div className="space-y-4">
          <div className="flex items-start space-x-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
            <div>
              <h4 className="font-medium text-red-800 dark:text-red-300">
                Cannot Cancel Order
              </h4>
              <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                {validation.message}
              </p>
            </div>
          </div>
        </div>
      );
    }

    const isFeeCharged = breakdown.hours_elapsed > 12;

    return (
      <div className="space-y-6">
        {/* Order Info */}
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div>
            <h4 className="font-medium">Order #{order.id}</h4>
            <p className="text-sm text-gray-500">
              Total: {formatCurrency(breakdown.order_amount)}
            </p>
          </div>
          <Badge variant={order.status === 'pending' ? 'secondary' : 'outline'}>
            {order.status}
          </Badge>
        </div>

        {/* Timing Information */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Clock className="h-5 w-5 text-blue-500" />
              <h4 className="font-medium">Cancellation Timing</h4>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Hours since order:</p>
                <p className="font-medium">{breakdown.hours_elapsed.toFixed(1)} hours</p>
              </div>
              <div>
                <p className="text-gray-500">Cancellation type:</p>
                <Badge variant={breakdown.within_threshold ? 'default' : 'destructive'}>
                  {breakdown.within_threshold ? 'Early' : 'Late'} Cancellation
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fee Breakdown */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3 mb-4">
              <Calculator className="h-5 w-5 text-green-500" />
              <h4 className="font-medium">Refund Breakdown</h4>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Original Amount:</span>
                <span className="font-medium">{formatCurrency(breakdown.order_amount)}</span>
              </div>
              
              <div className="flex justify-between items-center text-red-600">
                <span className="text-sm flex items-center">
                  <TrendingDown className="h-4 w-4 mr-1" />
                  Service Charge (5%):
                </span>
                <span className="font-medium">-{formatCurrency(breakdown.service_charge)}</span>
              </div>

              {breakdown.farmer_allocation > 0 && (
                <div className="flex justify-between items-center text-orange-600">
                  <span className="text-sm flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    Farmer Compensation (30%):
                  </span>
                  <span className="font-medium">-{formatCurrency(breakdown.farmer_allocation)}</span>
                </div>
              )}

              <div className="border-t pt-2">
                <div className="flex justify-between items-center text-lg font-semibold">
                  <span className="text-green-600">Your Refund:</span>
                  <span className="text-green-600">{formatCurrency(breakdown.customer_refund)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Warning for late cancellations */}
        {!breakdown.within_threshold && (
          <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-orange-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-orange-800 dark:text-orange-300">
                  Late Cancellation Fee
                </h4>
                <p className="text-sm text-orange-600 dark:text-orange-400 mt-1">
                  Since you're cancelling after 12 hours, a portion (30%) will be allocated to the farmers 
                  as compensation for their preparation work.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            onClick={handleClose}
            className="flex-1"
          >
            Keep Order
          </Button>
          <Button 
            onClick={() => setStep('confirm')}
            variant="destructive"
            className="flex-1"
          >
            Proceed to Cancel
          </Button>
        </div>
      </div>
    );
  };

  const renderConfirmation = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-semibold">Confirm Order Cancellation</h3>
        <p className="text-sm text-gray-500">
          This action cannot be undone. Are you sure you want to cancel this order?
        </p>
      </div>

      {/* Refund Summary */}
      {cancellationData?.breakdown && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Receipt className="h-5 w-5 text-green-500" />
              <h4 className="font-medium">Refund Summary</h4>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">You will receive</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(cancellationData.breakdown.customer_refund)}
              </p>
              <p className="text-xs text-gray-500">
                Refund will be processed to your original payment method
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reason for cancellation */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Reason for cancellation (optional)
        </label>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Please let us know why you're cancelling..."
          rows={3}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <Button 
          variant="outline" 
          onClick={() => setStep('preview')}
          className="flex-1"
        >
          Back
        </Button>
        <Button 
          onClick={handleCancelOrder}
          variant="destructive"
          disabled={loading}
          className="flex-1"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            'Confirm Cancellation'
          )}
        </Button>
      </div>
    </div>
  );

  const renderProcessing = () => (
    <div className="flex flex-col items-center justify-center py-12 space-y-4">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold">Processing Cancellation</h3>
        <p className="text-sm text-gray-500">
          Please wait while we process your refund...
        </p>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <span>Cancel Order #{order.id}</span>
          </DialogTitle>
        </DialogHeader>

        {step === 'preview' && renderCancellationPreview()}
        {step === 'confirm' && renderConfirmation()}
        {step === 'processing' && renderProcessing()}
      </DialogContent>
    </Dialog>
  );
}