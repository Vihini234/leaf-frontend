import { useEffect, useState } from 'react';
import { farmerService } from '@/lib/services';
import orderService from '@/lib/services/orderService';
import { Card } from '@/components/ui/card';
import SidebarLayout from '@/components/layouts/SidebarLayout';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/hooks/useAuth';

export default function FarmerOrdersPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [markingReady, setMarkingReady] = useState(null);

  useEffect(() => {
    async function fetchOrders() {
      setLoading(true);
      setError(null);
      try {
        const response = await farmerService.getOrders(user?.id);
        setOrders(response.data || response.orders || []);
      } catch (err) {
        setError(err.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    }
    
    if (user?.id) {
      fetchOrders();
    }
  }, [user?.id]);  let content;
  if (loading) {
    // Animated skeleton placeholders for loading state
    content = (
      <div className="space-y-8 w-full max-w-3xl p-2">
        {[1,2,3].map(i => (
          <div key={i} className="overflow-hidden shadow-lg border border-gray-200 bg-white dark:bg-zinc-900 dark:border-zinc-800 rounded-xl animate-pulse">
            <div className="h-10 bg-gradient-to-r from-green-200 to-lime-100 dark:from-green-800 dark:to-lime-700 w-full" />
            <div className="px-6 py-4 flex flex-col gap-4">
              <div className="h-4 w-1/3 bg-gray-200 dark:bg-zinc-700 rounded" />
              <div className="h-4 w-1/4 bg-gray-200 dark:bg-zinc-700 rounded" />
              <div className="mt-3 space-y-2">
                <div className="h-4 w-1/2 bg-gray-200 dark:bg-zinc-700 rounded" />
                <div className="h-4 w-2/3 bg-gray-200 dark:bg-zinc-700 rounded" />
                <div className="h-4 w-1/3 bg-gray-200 dark:bg-zinc-700 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  } else if (error) {
    content = <div className="text-red-500 text-center py-8">{error}</div>;
  } else if (orders.length === 0) {
    content = <div className="text-gray-500 text-center">No orders found.</div>;
  } else {
    content = (
      <div className="w-full p-2 mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map(order => (
            <Card
              key={order.id}
              className="h-full w-full flex flex-col overflow-hidden shadow-lg border border-gray-200 bg-white dark:bg-zinc-900 dark:border-zinc-800 rounded-xl transition hover:shadow-xl text-left"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-3 bg-gradient-to-r from-green-500 to-lime-400 dark:from-green-700 dark:to-lime-600">
                <div className="text-white font-bold text-lg tracking-wide">Order #{order.id}</div>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-semibold shadow-sm
                    ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      order.status === 'completed' ? 'bg-green-100 text-green-800' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'}
                  `}
                >
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
              {/* Body */}
              <div className="px-6 py-4 flex flex-col gap-2">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-sm text-gray-700 dark:text-gray-200">
                  <div>Placed: <span className="font-medium">{order.placed_at || order.created_at}</span></div>
                  <div>Total: <span className="font-bold text-green-600 dark:text-green-400">Rs {order.total_amount || order.total_price}</span></div>
                </div>
                {/* Payment Status */}
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600 dark:text-gray-300">Payment:</span>
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs font-medium
                      ${order.payment_status === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        order.payment_status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                        order.payment_status === 'failed' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'}
                    `}
                  >
                    {order.payment_status ? order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1) : 'Unknown'}
                  </span>
                </div>
                <div className="mt-3">
                  <div className="font-semibold mb-2 text-gray-800 dark:text-gray-100">Items</div>
                  <div className="flex flex-col gap-3">
                    {(order.items || []).map(item => (
                      <div
                        key={item.id || item.product_id}
                        className="flex items-center gap-4 bg-gray-50 dark:bg-zinc-800 rounded-lg p-3 border border-gray-100 dark:border-zinc-700 shadow-sm"
                      >
                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={item.product_name}
                            className="w-14 h-14 object-cover rounded border border-gray-200 dark:border-zinc-700 bg-white"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate text-gray-900 dark:text-gray-100">{item.product_name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Qty: {item.quantity} x Rs {item.unit_price}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">Unit: {item.amount_per_unit} {item.unit}</div>
                        </div>
                        <div className="text-sm font-semibold text-right text-green-700 dark:text-green-400 whitespace-nowrap">Rs {item.total_price}</div>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Action Button */}
                {order.status === 'pending' && order.payment_status === 'paid' && (
                  <div className="mt-4 flex justify-end">
                    <button
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow transition disabled:opacity-60 disabled:cursor-not-allowed"
                      onClick={() => handleMarkReady(order.id)}
                      disabled={markingReady === order.id}
                    >
                      {markingReady === order.id ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Updating...
                        </>
                      ) : (
                        'Ready for Pickup'
                      )}
                    </button>
                  </div>
                )}
                {/* Show payment status information */}
                {order.status === 'pending' && order.payment_status !== 'paid' && (
                  <div className="mt-4 flex justify-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                      </svg>
                      Waiting for payment confirmation
                    </div>
                  </div>
                )}
                {order.status === 'ready_for_pickup' && (
                  <div className="mt-4 flex justify-end">
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-100 text-green-800 font-semibold">
                      ✓ Ready for Pickup
                    </span>
                  </div>
                )}
                {(order.status === 'assigned' || order.status === 'picked_up' || order.status === 'in_transit') && (
                  <div className="mt-4 flex justify-end">
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-100 text-blue-800 font-semibold">
                      🚚 Out for Delivery
                    </span>
                  </div>
                )}
                {order.status === 'delivered' && (
                  <div className="mt-4 flex justify-end">
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-100 text-green-800 font-semibold">
                      ✅ Delivered
                    </span>
                  </div>
                )}
              </div>
            </Card>
          ))}
          {/* Single upcoming order placeholder */}
          <div className="h-full w-full flex flex-col overflow-hidden shadow-lg border border-dashed border-gray-300 bg-white dark:bg-zinc-900 dark:border-zinc-800 rounded-xl animate-pulse">
            <div className="h-10 bg-gradient-to-r from-gray-200 to-gray-100 dark:from-zinc-800 dark:to-zinc-700 w-full" />
            <div className="px-6 py-4 flex flex-col gap-4 flex-1">
              <div className="h-4 w-1/3 bg-gray-200 dark:bg-zinc-700 rounded" />
              <div className="h-4 w-1/4 bg-gray-200 dark:bg-zinc-700 rounded" />
              <div className="mt-3 space-y-2">
                <div className="h-4 w-1/2 bg-gray-200 dark:bg-zinc-700 rounded" />
                <div className="h-4 w-2/3 bg-gray-200 dark:bg-zinc-700 rounded" />
                <div className="h-4 w-1/3 bg-gray-200 dark:bg-zinc-700 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Handler for marking order as ready for dispatch
  async function handleMarkReady(orderId) {
    try {
      setMarkingReady(orderId);
      
      console.log('Updating order status for order:', orderId);
      
      // Use the orderService instead of direct fetch
      const result = await orderService.updateOrderStatus(orderId, 'ready_for_pickup');
      
      console.log('Order status update result:', result);
      
      // Check if the result indicates success
      if (result && (result.success === true || result.success === undefined)) {
        // Update local state
        setOrders(prev => prev.map(o => 
          o.id === orderId 
            ? { ...o, status: 'ready_for_pickup' } 
            : o
        ));
        alert('Order marked as ready for pickup successfully!');
      } else {
        throw new Error(result?.message || 'Failed to update order status');
      }
    } catch (error) {
      console.error('Error marking order ready:', error);
      console.error('Error details:', error.response?.data || error.message);
      
      // More detailed error message
      let errorMessage = 'Failed to mark order as ready for pickup.';
      if (error.response?.data?.message) {
        errorMessage += ` Error: ${error.response.data.message}`;
      } else if (error.message) {
        errorMessage += ` Error: ${error.message}`;
      }
      
      alert(errorMessage + ' Please try again.');
    } finally {
      setMarkingReady(null);
    }
  }

  return (
    <SidebarLayout role="farmer" title={<span>{t('myOrders') || 'My Orders'}</span>} subtitle={t('viewAndManageYourOrders') || 'View and manage your orders'}>
      {content}
    </SidebarLayout>
  );
}
