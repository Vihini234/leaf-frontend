

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/hooks/useAuth';
import { orderService } from '@/lib/services';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Loader2, 
  PackageOpen, 
  Calendar,
  MapPin,
  Truck,
  Clock,
  Package,
  Receipt,
  ArrowRight,
  Eye,
  X,
  RefreshCw
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import TopNavLayout from '@/components/layouts/TopNavLayout';
import { cn } from '@/lib/utils';

export default function OrderHistory() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialog, setCancelDialog] = useState({ open: false, order: null });
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    async function fetchOrders() {
      if (!user?.id) return;
      setLoading(true);
      try {
        const ordersRes = await orderService.listOrders(user.id);
        if (ordersRes.data?.success) {
          setOrders(ordersRes.data.data);
        } else {
          setOrders([]);
        }
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, [user]);

  const getStatusConfig = (status) => {
    const configs = {
      pending: {
        color: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        icon: Clock,
        label: 'Pending',
        description: 'Order is being processed'
      },
      confirmed: {
        color: 'bg-blue-50 text-blue-700 border-blue-200',
        icon: Package,
        label: 'Confirmed',
        description: 'Order confirmed and preparing'
      },
      ready_for_pickup: {
        color: 'bg-blue-50 text-blue-700 border-blue-200',
        icon: Package,
        label: 'Ready for Pickup',
        description: 'Order is ready for pickup'
      },
      assigned: {
        color: 'bg-purple-50 text-purple-700 border-purple-200',
        icon: Truck,
        label: 'Assigned',
        description: 'Assigned to delivery agent'
      },
      processing: {
        color: 'bg-purple-50 text-purple-700 border-purple-200',
        icon: Package,
        label: 'Processing',
        description: 'Order is being prepared'
      },
      picked_up: {
        color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        icon: Truck,
        label: 'Picked Up',
        description: 'Order has been picked up'
      },
      shipped: {
        color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        icon: Truck,
        label: 'Shipped',
        description: 'Order is on the way'
      },
      in_transit: {
        color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        icon: Truck,
        label: 'In Transit',
        description: 'Order is on the way'
      },
      delivered: {
        color: 'bg-green-50 text-green-700 border-green-200',
        icon: PackageOpen,
        label: 'Delivered',
        description: 'Order delivered successfully'
      },
      cancelled: {
        color: 'bg-red-50 text-red-700 border-red-200',
        icon: X,
        label: 'Cancelled',
        description: 'Order was cancelled'
      }
    };
    return configs[status] || configs.pending;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    };
  };

  const handleViewOrder = (orderId) => {
    navigate(`/customer/orders/${orderId}`);
  };

  const handleCancelOrder = (order) => {
    setCancelDialog({ open: true, order });
    setCancelReason('');
  };

  const handleCancelConfirm = async () => {
    if (!cancelDialog.order) return;
    
    setCancelling(true);
    try {
      const result = await orderService.cancelOrderByCustomer(cancelDialog.order.id, cancelReason);
      
      if (result.success) {
        // Update the order in the list
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.id === cancelDialog.order.id 
              ? { ...order, status: 'cancelled', ...result.data }
              : order
          )
        );
        setCancelDialog({ open: false, order: null });
        setCancelReason('');
      } else {
        alert(result.message || 'Failed to cancel order');
      }
    } catch (err) {
      console.error('Cancel order error:', err);
      alert('Failed to cancel order. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  const handleCancelDialogClose = () => {
    setCancelDialog({ open: false, order: null });
    setCancelReason('');
  };

  return (
    <TopNavLayout>
      {loading ? (
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-500">{t('loadingOrders') || 'Loading your orders...'}</p>
          </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Receipt className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {t('orderHistory') || 'Order History'}
              </h1>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              {t('trackAndManageOrders') || 'Track and manage all your orders in one place'}
            </p>
            {orders.length > 0 && (
              <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Package className="h-4 w-4" />
                  {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                </span>
              </div>
            )}
          </div>

          {orders.length === 0 ? (
            <Card className="text-center py-16">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-full p-6">
                  <PackageOpen className="w-12 h-12 text-gray-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {t('noOrdersFound') || 'No orders yet'}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-md">
                    {t('ordersAppearHere') || 'Your orders will appear here once you make your first purchase. Start shopping to see your order history.'}
                  </p>
                </div>
                <Button className="mt-4" onClick={() => navigate('/customer/products')}>
                  {t('startShopping') || 'Start Shopping'}
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-6">
              {orders.map(order => {
                const statusConfig = getStatusConfig(order.status);
                const StatusIcon = statusConfig.icon;
                const orderDate = formatDate(order.placed_at);
                
                return (
                  <Card key={order.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-200 py-0">
                    {/* Order Header */}
                    <div className="p-6 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-900">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="bg-white dark:bg-gray-800 rounded-full p-3 shadow-sm">
                            <StatusIcon className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {t('order')} #{order.id}
                            </h3>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {orderDate.date} at {orderDate.time}
                              </span>
                              <span className="flex items-center gap-1">
                                <Package className="h-4 w-4" />
                                {order.items?.length || 0} {(order.items?.length || 0) === 1 ? 'item' : 'items'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <Badge className={cn('px-3 py-1 text-sm font-medium border', statusConfig.color)}>
                          {statusConfig.label}
                        </Badge>
                      </div>

                      {/* Order Summary */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                          <div className="text-sm text-gray-500 mb-1">{t('total') || 'Total Amount'}</div>
                          <div className="text-xl font-bold text-gray-900 dark:text-white">
                            Rs. {order.total_amount}
                          </div>
                        </div>
                        
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                          <div className="text-sm text-gray-500 mb-1">{t('status') || 'Status'}</div>
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {statusConfig.description}
                          </div>
                        </div>
                        
                        {order.delivery_address && (
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                            <div className="text-sm text-gray-500 mb-1 flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {t('deliveryAddress') || 'Delivery Address'}
                            </div>
                            <div className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                              {order.delivery_address}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleViewOrder(order.id)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          {t('viewOrderDetails') || 'View Details'}
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                        
                        {/* Cancel Button - only show if order can be cancelled */}
                        {(() => {
                          const cancellationCheck = orderService.canCancelOrder(order);
                          if (cancellationCheck.canCancel) {
                            return (
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
                                onClick={() => handleCancelOrder(order)}
                              >
                                <X className="h-4 w-4 mr-2" />
                                {t('cancelOrder') || 'Cancel'}
                              </Button>
                            );
                          }
                          return null;
                        })()}
                      </div>
                      
                      {/* Refund Info for Cancelled Orders */}
                      {order.status === 'cancelled' && order.refund_status && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                          <div className="flex items-center gap-2 text-sm">
                            <RefreshCw className="h-4 w-4 text-red-600" />
                            <span className="font-medium text-red-800">
                              {orderService.getRefundStatusText(order.refund_status)}
                            </span>
                            {order.refund_amount && (
                              <span className="text-red-700">
                                - Rs. {order.refund_amount}
                              </span>
                            )}
                          </div>
                          {order.cancellation_reason && (
                            <p className="text-red-700 text-sm mt-1">
                              Reason: {order.cancellation_reason}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Cancel Order Dialog */}
      <Dialog open={cancelDialog.open} onOpenChange={handleCancelDialogClose}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <X className="h-5 w-5 text-red-600" />
              {t('cancelOrder') || 'Cancel Order'}
            </DialogTitle>
            <DialogDescription>
              {t('cancelOrderConfirmation') || 'Are you sure you want to cancel this order? This action cannot be undone.'}
              {cancelDialog.order?.payment_status === 'paid' && (
                <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-blue-800 text-sm">
                    {t('refundInfo') || 'A refund will be processed to your original payment method within 5-10 business days.'}
                  </p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="cancelReason">
                {t('cancellationReason') || 'Reason for cancellation (optional)'}
              </Label>
              <Textarea
                id="cancelReason"
                placeholder={t('cancellationReasonPlaceholder') || 'Please let us know why you\'re cancelling...'}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={handleCancelDialogClose}
              disabled={cancelling}
            >
              {t('keepOrder') || 'Keep Order'}
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleCancelConfirm}
              disabled={cancelling}
            >
              {cancelling ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('cancelling') || 'Cancelling...'}
                </>
              ) : (
                <>
                  <X className="h-4 w-4 mr-2" />
                  {t('confirmCancel') || 'Yes, Cancel Order'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TopNavLayout>
  );
}
