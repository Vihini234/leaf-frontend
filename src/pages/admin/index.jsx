import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, Users, Package, ShoppingBag, Settings, Flag, ArrowRight, CreditCard, RefreshCcw } from 'lucide-react';
import { useCurrency } from '@/lib/currency';
import { useNavigate } from 'react-router-dom';

export default function AdminHome() {
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();

  const stats = [
    { title: 'Total Users', value: '1,247', icon: Users, change: '+12%', color: 'text-blue-600' },
    { title: 'Total Products', value: '892', icon: Package, change: '+8%', color: 'text-green-600' },
    { title: 'Active Orders', value: '156', icon: ShoppingBag, change: '+23%', color: 'text-orange-600' },
    { title: 'Revenue', value: formatPrice(12459), icon: BarChart3, change: '+15%', color: 'text-purple-600' },
  ];

  const quickActions = [
    {
      title: 'Orders & Delivery',
      description: 'Manage orders, delivery assignments and agents',
      icon: ShoppingBag,
      href: '/admin/orders',
      enabled: true
    },
    {
      title: 'Refund Management',
      description: 'Track and manage order refunds and cancellation fees',
      icon: RefreshCcw,
      href: '/admin/refunds',
      enabled: true
    },
    {
      title: 'Payment Analytics',
      description: 'View financial insights and payment performance metrics',
      icon: CreditCard,
      href: '/admin/payment-analytics',
      enabled: true
    },
    {
      title: 'Localization',
      description: 'Manage translations and language settings',
      icon: Flag,
      href: '/admin/localization',
      enabled: true
    },
    {
      title: 'User Management',
      description: 'Add, edit, and manage user accounts',
      icon: Users,
      href: '/admin/users',
      enabled: false
    },
    {
      title: 'System Settings',
      description: 'Configure application settings',
      icon: Settings,
      href: '/admin/settings',
      enabled: false
    }
  ];

  return (
    <SidebarLayout
      role="admin"
      title="Admin Dashboard"
      subtitle="System overview and management"
    >
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <Card key={stat.title} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</p>
                  <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                  <p className="text-sm text-green-600">{stat.change} from last month</p>
                </div>
                <stat.icon className="h-8 w-8 text-gray-400" />
              </div>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quickActions.map((action) => (
              <div
                key={action.title}
                className={`p-4 border rounded-lg transition-all ${
                  action.enabled 
                    ? 'hover:shadow-md cursor-pointer border-gray-200 hover:border-gray-300' 
                    : 'opacity-50 cursor-not-allowed border-gray-100'
                }`}
                onClick={() => action.enabled && navigate(action.href)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-3">
                    <action.icon className={`h-6 w-6 mt-1 ${action.enabled ? 'text-primary' : 'text-gray-400'}`} />
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">{action.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{action.description}</p>
                    </div>
                  </div>
                  {action.enabled && <ArrowRight className="h-4 w-4 text-gray-400" />}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* System Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">System Health</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Database</span>
                <span className="text-sm font-medium text-green-600">Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">API Services</span>
                <span className="text-sm font-medium text-green-600">Running</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Cache</span>
                <span className="text-sm font-medium text-green-600">Operational</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="text-sm">
                <p className="font-medium">New order placed</p>
                <p className="text-gray-600">2 minutes ago</p>
              </div>
              <div className="text-sm">
                <p className="font-medium">User registered</p>
                <p className="text-gray-600">15 minutes ago</p>
              </div>
              <div className="text-sm">
                <p className="font-medium">Product updated</p>
                <p className="text-gray-600">1 hour ago</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </SidebarLayout>
  );
}
