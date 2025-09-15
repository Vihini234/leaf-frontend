

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/hooks/useAuth';
import { orderService } from '@/lib/services';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  Eye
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
      processing: {
        color: 'bg-purple-50 text-purple-700 border-purple-200',
        icon: Package,
        label: 'Processing',
        description: 'Order is being prepared'
      },
      shipped: {
        color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        icon: Truck,
        label: 'Shipped',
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
        icon: Clock,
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
                  <Card key={order.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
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

                      {/* View Details Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full mt-2"
                        onClick={() => handleViewOrder(order.id)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        {t('viewOrderDetails') || 'View Order Details'}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </TopNavLayout>
  );
}
