import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/hooks/useAuth';
import { orderService, reviewService } from '@/lib/services';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Loader2, 
  ArrowLeft,
  Calendar,
  MapPin,
  Truck,
  Clock,
  Package,
  Receipt,
  Phone,
  User,
  CreditCard,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Edit3,
  Star,
  Trash2
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import TopNavLayout from '@/components/layouts/TopNavLayout';
import InlineReview from '@/components/InlineReview';
import OrderCancellationDialog from '@/components/customer/OrderCancellationDialog';
import { cn } from '@/lib/utils';

export default function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useTranslation();
  
  const [order, setOrder] = useState(null);
  const [orderReviews, setOrderReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [editingReviews, setEditingReviews] = useState({});
  const [deletingReviews, setDeletingReviews] = useState({});
  const [showCancellationDialog, setShowCancellationDialog] = useState(false);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!user || !orderId) return;
      
      try {
        setLoading(true);
        
        // Fetch order details
        const orderRes = await orderService.getOrder(orderId);
        if (orderRes?.data?.success) {
          setOrder(orderRes.data.data);
          
          // Fetch reviews for this order
          try {
            const reviewRes = await reviewService.getOrderReviews(orderId);
            if (reviewRes?.success && Array.isArray(reviewRes.data)) {
              setOrderReviews(reviewRes.data);
            } else if (reviewRes && Array.isArray(reviewRes.data)) {
              setOrderReviews(reviewRes.data);
            } else {
              setOrderReviews([]);
            }
          } catch {
            setOrderReviews([]);
          }
        } else {
          // Order not found or error
          navigate('/customer/orders');
        }
      } catch (error) {
        console.error('Failed to fetch order details:', error);
        navigate('/customer/orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [user, orderId, navigate]);

  const getStatusConfig = (status) => {
    const configs = {
      pending: {
        color: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        icon: Clock,
        label: 'Pending',
        description: 'Order is being processed',
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800'
      },
      confirmed: {
        color: 'bg-blue-50 text-blue-700 border-blue-200',
        icon: Package,
        label: 'Confirmed',
        description: 'Order confirmed and being prepared',
        bgColor: 'bg-blue-100',
        textColor: 'text-blue-800'
      },
      shipped: {
        color: 'bg-purple-50 text-purple-700 border-purple-200',
        icon: Truck,
        label: 'Shipped',
        description: 'Order is on the way',
        bgColor: 'bg-purple-100',
        textColor: 'text-purple-800'
      },
      delivered: {
        color: 'bg-green-50 text-green-700 border-green-200',
        icon: CheckCircle,
        label: 'Delivered',
        description: 'Order successfully delivered',
        bgColor: 'bg-green-100',
        textColor: 'text-green-800'
      },
      cancelled: {
        color: 'bg-red-50 text-red-700 border-red-200',
        icon: XCircle,
        label: 'Cancelled',
        description: 'Order has been cancelled',
        bgColor: 'bg-red-100',
        textColor: 'text-red-800'
      }
    };
    return configs[status.toLowerCase()] || configs.pending;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', { 
        weekday: 'long',
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    };
  };

  const handleReviewSubmitted = async () => {
    try {
      setReviewsLoading(true);
      const res = await reviewService.getOrderReviews(orderId);
      setOrderReviews((res && Array.isArray(res.data)) ? res.data : []);
    } catch {
      setOrderReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  const toggleReviewEdit = (itemId) => {
    setEditingReviews(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const handleDeleteReview = async (reviewId, itemId) => {
    try {
      setDeletingReviews(prev => ({ ...prev, [itemId]: true }));
      await reviewService.deleteReview(reviewId);
      // Refresh reviews after deletion
      await handleReviewSubmitted();
    } catch (error) {
      console.error('Failed to delete review:', error);
      alert('Failed to delete review. Please try again.');
    } finally {
      setDeletingReviews(prev => ({ ...prev, [itemId]: false }));
    }
  };

  const handleCancellationSuccess = async (cancellationData) => {
    // Refresh order details after successful cancellation
    try {
      const orderRes = await orderService.getOrder(orderId);
      if (orderRes?.data?.success) {
        setOrder(orderRes.data.data);
      }
    } catch (error) {
      console.error('Failed to refresh order after cancellation:', error);
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3 w-3 ${
              star <= rating
                ? 'text-yellow-400 fill-current'
                : 'text-gray-300'
            }`}
          />
        ))}
        <span className="ml-1 text-xs text-gray-500">({rating})</span>
      </div>
    );
  };

  const getOrderTimeline = (order) => {
    const timeline = [
      {
        status: 'pending',
        label: 'Order Placed',
        date: order.placed_at,
        completed: true,
        description: 'Your order has been successfully placed'
      }
    ];

    if (order.confirmed_at) {
      timeline.push({
        status: 'confirmed',
        label: 'Order Confirmed',
        date: order.confirmed_at,
        completed: true,
        description: 'Order confirmed and being prepared'
      });
    }

    if (order.shipped_at) {
      timeline.push({
        status: 'shipped',
        label: 'Order Shipped',
        date: order.shipped_at,
        completed: true,
        description: 'Order is on the way to your location'
      });
    }

    if (order.delivered_at) {
      timeline.push({
        status: 'delivered',
        label: 'Order Delivered',
        date: order.delivered_at,
        completed: true,
        description: 'Order successfully delivered'
      });
    }

    return timeline;
  };

  if (loading) {
    return (
      <TopNavLayout>
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-500">{t('loadingOrderDetails') || 'Loading order details...'}</p>
          </div>
        </div>
      </TopNavLayout>
    );
  }

  if (!order) {
    return (
      <TopNavLayout>
        <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {t('orderNotFound') || 'Order Not Found'}
            </h2>
            <p className="text-gray-500 mb-6">
              {t('orderNotFoundMessage') || 'The order you are looking for could not be found.'}
            </p>
            <Button onClick={() => navigate('/customer/orders')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('backToOrders') || 'Back to Orders'}
            </Button>
          </div>
        </div>
      </TopNavLayout>
    );
  }

  const statusConfig = getStatusConfig(order.status);
  const StatusIcon = statusConfig.icon;
  const orderDate = formatDate(order.placed_at);
  const timeline = getOrderTimeline(order);

  return (
    <TopNavLayout>
      <div className="max-w-6xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/customer/orders')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('backToOrders') || 'Back to Orders'}
          </Button>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Receipt className="h-8 w-8 text-primary" />
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {t('order')} #{order.id}
                </h1>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                {t('orderPlacedOn')} {orderDate.date} {t('at')} {orderDate.time}
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              <Badge className={cn('px-4 py-2 text-lg font-medium border', statusConfig.color)}>
                <StatusIcon className="h-5 w-5 mr-2" />
                {statusConfig.label}
              </Badge>
              
              {/* Cancel Order Button - only show for cancellable orders */}
              {order.status && ['pending', 'ready_for_pickup', 'assigned'].includes(order.status) && (
                <Button 
                  variant="destructive" 
                  onClick={() => setShowCancellationDialog(true)}
                  size="sm"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Cancel Order
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  {t('orderTimeline') || 'Order Timeline'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {timeline.map((item, index) => {
                    const config = getStatusConfig(item.status);
                    const TimelineIcon = config.icon;
                    const isLast = index === timeline.length - 1;
                    
                    return (
                      <div key={item.status} className="flex">
                        <div className="flex flex-col items-center mr-4">
                          <div className={cn(
                            "flex items-center justify-center w-10 h-10 rounded-full border-2",
                            item.completed 
                              ? `${config.bgColor} ${config.textColor} border-current` 
                              : "bg-gray-100 text-gray-400 border-gray-300"
                          )}>
                            <TimelineIcon className="h-5 w-5" />
                          </div>
                          {!isLast && (
                            <div className={cn(
                              "w-0.5 h-8 mt-2",
                              item.completed ? "bg-gray-300" : "bg-gray-200"
                            )} />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="flex items-center justify-between">
                            <h4 className={cn(
                              "font-medium",
                              item.completed ? "text-gray-900 dark:text-white" : "text-gray-500"
                            )}>
                              {item.label}
                            </h4>
                            {item.date && (
                              <span className="text-sm text-gray-500">
                                {formatDate(item.date).date}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  {t('orderItems') || 'Order Items'} ({order.items?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items?.map((item) => {
                    const existingReview = orderReviews.find(r =>
                      r.order_item_id === item.id &&
                      r.user_id === user.id
                    );

                    return (
                      <div key={item.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                        {/* Order Item Info */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex-1">
                            <h5 className="font-semibold text-gray-900 dark:text-white">
                              {item.product_name}
                            </h5>
                            <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mt-1">
                              <span>Qty: {item.quantity}</span>
                              <span>@ Rs. {item.unit_price}/{item.unit}</span>
                              <span>Total: Rs. {item.total_price}</span>
                            </div>
                          </div>
                        </div>

                        {/* Review Section for this item */}
                        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <Star className="h-4 w-4 text-yellow-400" />
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {existingReview ? 'Your Review' : 'Add Review'}
                              </span>
                              {existingReview && (
                                <Badge variant="secondary" className="text-xs">
                                  Reviewed
                                </Badge>
                              )}
                            </div>
                            {existingReview && !editingReviews[item.id] && (
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => toggleReviewEdit(item.id)}
                                  className="h-8 px-2 text-xs"
                                  disabled={deletingReviews[item.id]}
                                >
                                  <Edit3 className="h-3 w-3 mr-1" />
                                  Edit
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteReview(existingReview.id, item.id)}
                                  className="h-8 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                                  disabled={deletingReviews[item.id]}
                                >
                                  {deletingReviews[item.id] ? (
                                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3 w-3 mr-1" />
                                  )}
                                  Delete
                                </Button>
                              </div>
                            )}
                          </div>

                          {existingReview && !editingReviews[item.id] ? (
                            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                              <div className="flex items-center justify-between mb-2">
                                {renderStars(existingReview.rating)}
                                <span className="text-xs text-gray-500">
                                  {new Date(existingReview.created_at).toLocaleDateString()}
                                </span>
                              </div>
                              {existingReview.comment && (
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                  {existingReview.comment}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div>
                              {editingReviews[item.id] && existingReview && (
                                <div className="flex justify-end mb-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => toggleReviewEdit(item.id)}
                                    className="h-8 px-2 text-xs"
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              )}
                              <InlineReview
                                productId={item.product_id || item.id}
                                userId={user.id}
                                orderItemId={item.id}
                                existingReview={editingReviews[item.id] ? existingReview : null}
                                disabled={reviewsLoading}
                                onReviewSubmitted={() => {
                                  handleReviewSubmitted();
                                  setEditingReviews(prev => ({
                                    ...prev,
                                    [item.id]: false
                                  }));
                                }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Order Summary & Info */}
          <div className="space-y-6">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  {t('orderSummary') || 'Order Summary'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t('subtotal') || 'Subtotal'}:</span>
                  <span className="font-medium">Rs. {order.subtotal || order.total_amount}</span>
                </div>
                {order.delivery_fee && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('deliveryFee') || 'Delivery Fee'}:</span>
                    <span className="font-medium">Rs. {order.delivery_fee}</span>
                  </div>
                )}
                {order.tax && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('tax') || 'Tax'}:</span>
                    <span className="font-medium">Rs. {order.tax}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>{t('total') || 'Total'}:</span>
                  <span>Rs. {order.total_amount}</span>
                </div>
              </CardContent>
            </Card>

            {/* Delivery Information */}
            {order.delivery_address && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    {t('deliveryInformation') || 'Delivery Information'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                      {t('deliveryAddress') || 'Delivery Address'}
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400">
                      {order.delivery_address}
                    </p>
                  </div>
                  
                  {order.delivery_phone && (
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        {t('contactNumber') || 'Contact Number'}
                      </h4>
                      <p className="text-gray-600 dark:text-gray-400">
                        {order.delivery_phone}
                      </p>
                    </div>
                  )}

                  {order.delivery_notes && (
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                        {t('deliveryNotes') || 'Delivery Notes'}
                      </h4>
                      <p className="text-gray-600 dark:text-gray-400">
                        {order.delivery_notes}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Customer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  {t('customerInformation') || 'Customer Information'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <span className="text-gray-600">{t('orderNumber') || 'Order Number'}:</span>
                  <span className="font-medium ml-2">#{order.id}</span>
                </div>
                <div>
                  <span className="text-gray-600">{t('orderDate') || 'Order Date'}:</span>
                  <span className="font-medium ml-2">{orderDate.date}</span>
                </div>
                <div>
                  <span className="text-gray-600">{t('status') || 'Status'}:</span>
                  <span className="font-medium ml-2">{statusConfig.label}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      {/* Order Cancellation Dialog */}
      <OrderCancellationDialog
        isOpen={showCancellationDialog}
        onClose={() => setShowCancellationDialog(false)}
        order={order}
        onCancellationSuccess={handleCancellationSuccess}
      />
    </TopNavLayout>
  );
}