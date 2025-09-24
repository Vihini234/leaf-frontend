import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthForm } from '@/components/auth-form';
import { AccessibilityControls } from '@/components/accessibility-controls';
import ProtectedRoute from '@/components/ProtectedRoute';
import { DynamicHome } from '@/components/DynamicHome';
import AdminHome from '@/pages/admin';
import CustomerHome from '@/pages/customer';
import OrderHistory from '@/pages/customer/order-history.jsx';
import OrderDetails from '@/pages/customer/order-details.jsx';
import FarmerHome from '@/pages/farmer';
import FarmDetails from '@/pages/farmer/farm-details';
import DeliveryAgentHome from '@/pages/delivery-agent';
import CartPage from '@/pages/cart';
import Checkout from '@/pages/cart/checkout.jsx';
import SearchPage from '@/pages/search';
import Profile from '@/pages/profile';
import { CartProvider } from '@/lib/hooks/useCart.jsx';
import { Toaster } from '@/components/ui/sonner';
import FarmerProducts from '@/pages/farmer/products.jsx';
import AdminLocalization from '@/pages/admin/localization.jsx';

import { UserProvider } from '@/lib/UserContext';

const App = () => {
  return (
    <UserProvider>
      <CartProvider>
        <div className="bg-muted h-screen flex flex-col">
          <div className="flex-1 min-h-0">
            <Routes>
              {/* Dynamic root route - shows appropriate dashboard based on user role */}
              <Route path="/" element={<DynamicHome />} />

              {/* Public routes */}
              <Route path="/login" element={<AuthForm />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/farmer/:farmerId/store" element={
                <React.Suspense fallback={<div>Loading...</div>}>
                  {React.createElement(React.lazy(() => import('./pages/farmer-store.jsx')))}
                </React.Suspense>
              } />
              <Route path="/forgot-password" element={
                <React.Suspense fallback={<div>Loading...</div>}>
                  {React.createElement(React.lazy(() => import('./pages/auth/forgot-password.jsx')))}
                </React.Suspense>
              } />
              <Route path="/reset-password" element={
                <React.Suspense fallback={<div>Loading...</div>}>
                  {React.createElement(React.lazy(() => import('./pages/auth/reset-password.jsx')))}
                </React.Suspense>
              } />
              <Route path="/verify-email" element={
                <React.Suspense fallback={<div>Loading...</div>}>
                  {React.createElement(React.lazy(() => import('./pages/auth/verify-email.jsx')))}
                </React.Suspense>
              } />

              {/* Protected routes for authenticated users */}
              <Route element={<ProtectedRoute />}>
                {/* Specific role routes (alternative access paths) */}
                <Route path="/admin" element={<AdminHome />} />
                <Route path="/admin/users" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/admin/users.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/admin/products" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/admin/products.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/admin/orders" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/admin/orders.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/admin/analytics" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/admin/analytics.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/admin/settings" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/admin/settings.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/admin/delivery-fees" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/admin/delivery-fees.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/admin/refunds" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/admin/refunds.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/admin/payment-analytics" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/admin/payment-analytics.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/farmer" element={<FarmerHome />} />
                <Route path="/farmer/farm-details" element={<FarmDetails />} />
                <Route path="/farmer/products" element={<FarmerProducts />} />
                <Route path="/farmer/orders" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/farmer/orders.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/farmer/payouts" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/farmer/payouts.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/delivery-agent" element={<DeliveryAgentHome />} />
                <Route path="/delivery-agent/deliveries" element={
                  <React.Suspense fallback={<div>Loading...</div>}>
                    {React.createElement(React.lazy(() => import('./pages/delivery-agent/deliveries.jsx')))}
                  </React.Suspense>
                } />
                <Route path="/customer" element={<CustomerHome />} />

                {/* Other protected routes */}
                <Route path="/cart" element={<CartPage />} />
                <Route path="/cart/checkout" element={<Checkout />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/customer/orders" element={<OrderHistory />} />
                <Route path="/customer/orders/:orderId" element={<OrderDetails />} />
                <Route path="/admin/localization" element={<AdminLocalization />} />
              </Route>

              {/* Fallback to home for unknown routes */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <AccessibilityControls />
          <Toaster richColors  position="top-right" />
        </div>
      </CartProvider>
    </UserProvider>
  );
};

export default App;
