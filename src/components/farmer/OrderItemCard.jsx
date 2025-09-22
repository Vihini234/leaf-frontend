import { useState } from 'react';
import orderService from '@/lib/services/orderService';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function OrderItemCard({ item, onItemUpdated }) {
  const [updating, setUpdating] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const statusOptions = [
    { value: 'pending', label: 'Pending', color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-200' },
    { value: 'confirmed', label: 'Confirmed', color: 'text-blue-600 bg-blue-100 dark:bg-blue-900 dark:text-blue-200' },
    { value: 'preparing', label: 'Preparing', color: 'text-orange-600 bg-orange-100 dark:bg-orange-900 dark:text-orange-200' },
    { value: 'ready', label: 'Ready', color: 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-200' },
    { value: 'picked_up', label: 'Picked Up', color: 'text-purple-600 bg-purple-100 dark:bg-purple-900 dark:text-purple-200' },
    { value: 'delivered', label: 'Delivered', color: 'text-green-700 bg-green-200 dark:bg-green-800 dark:text-green-100' },
    { value: 'cancelled_by_farmer', label: 'Cancelled (You)', color: 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-200' },
    { value: 'cancelled_by_customer', label: 'Cancelled (Customer)', color: 'text-red-500 bg-red-50 dark:bg-red-950 dark:text-red-300' },
    { value: 'cancelled_by_system', label: 'Cancelled (System)', color: 'text-gray-600 bg-gray-100 dark:bg-gray-900 dark:text-gray-200' },
  ];

  const currentStatus = statusOptions.find(s => s.value === item.item_status) || statusOptions[0];
  const canUpdateStatus = !['delivered', 'cancelled_by_farmer', 'cancelled_by_customer', 'cancelled_by_system'].includes(item.item_status);
  const canCancel = !['delivered', 'cancelled_by_farmer', 'cancelled_by_customer', 'cancelled_by_system'].includes(item.item_status);

  const handleStatusUpdate = async (newStatus) => {
    if (newStatus === item.item_status) return;

    setUpdating(true);
    try {
      await orderService.updateOrderItemStatus(item.id, newStatus);
      toast.success('Item status updated successfully');
      onItemUpdated?.();
    } catch (error) {
      console.error('Error updating item status:', error);
      toast.error(error.response?.data?.message || 'Failed to update item status');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelItem = async () => {
    if (!cancelReason.trim()) {
      toast.error('Please provide a reason for cancellation');
      return;
    }

    setCancelling(true);
    try {
      await orderService.cancelOrderItem(item.id, cancelReason);
      toast.success('Item cancelled successfully');
      setShowCancelDialog(false);
      setCancelReason('');
      onItemUpdated?.();
    } catch (error) {
      console.error('Error cancelling item:', error);
      toast.error(error.response?.data?.message || 'Failed to cancel item');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="flex items-center gap-4 bg-gray-50 dark:bg-zinc-800 rounded-lg p-4 border border-gray-100 dark:border-zinc-700 shadow-sm">
      {item.image_url && (
        <img
          src={item.image_url}
          alt={item.product_name}
          className="w-16 h-16 object-cover rounded border border-gray-200 dark:border-zinc-700 bg-white"
        />
      )}
      
      <div className="flex-1 min-w-0">
        <div className="font-medium truncate text-gray-900 dark:text-gray-100">{item.product_name}</div>
        <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Qty: {item.quantity} x Rs {item.unit_price}
          {item.unit && <span className="ml-2">({item.amount_per_unit} {item.unit})</span>}
        </div>
        <div className="text-sm font-medium text-green-700 dark:text-green-400 mt-1">
          Rs {item.total_price || (item.quantity * item.unit_price)}
        </div>
      </div>

      <div className="flex flex-col gap-2 items-end">
        {/* Status Badge */}
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${currentStatus.color}`}>
          {currentStatus.label}
        </span>

        {/* Status Update Controls */}
        <div className="flex gap-2 items-center">
          {canUpdateStatus && (
            <Select
              value={item.item_status}
              onValueChange={handleStatusUpdate}
              disabled={updating}
            >
              <SelectTrigger className="w-32 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusOptions
                  .filter(option => ['confirmed', 'preparing', 'ready'].includes(option.value))
                  .map(option => (
                    <SelectItem key={option.value} value={option.value} className="text-xs">
                      {option.label}
                    </SelectItem>
                  ))
                }
              </SelectContent>
            </Select>
          )}

          {canCancel && (
            <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950 h-8 px-3 text-xs"
                >
                  Cancel
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Cancel Item</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to cancel "{item.product_name}"? This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Reason for cancellation</label>
                    <Textarea
                      placeholder="e.g., Out of stock, Quality issues, etc."
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowCancelDialog(false);
                      setCancelReason('');
                    }}
                    disabled={cancelling}
                  >
                    Keep Item
                  </Button>
                  <Button 
                    variant="destructive" 
                    onClick={handleCancelItem}
                    disabled={cancelling || !cancelReason.trim()}
                  >
                    {cancelling ? 'Cancelling...' : 'Cancel Item'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Cancellation Info */}
        {item.item_status?.startsWith('cancelled') && item.cancellation_reason && (
          <div className="text-xs text-gray-500 dark:text-gray-400 text-right max-w-32">
            Reason: {item.cancellation_reason}
          </div>
        )}
      </div>
    </div>
  );
}