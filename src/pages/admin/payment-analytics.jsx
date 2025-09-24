import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Users,
  Clock,
  Calculator,
  Receipt,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { useCurrency } from '@/lib/currency';
import paymentService from '@/lib/services/paymentService';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function PaymentAnalytics() {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();
  
  const [loading, setLoading] = useState(true);
  const [statistics, setStatistics] = useState(null);
  const [timeRange, setTimeRange] = useState('30d');
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    to: new Date()
  });

  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange, dateRange]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      const filters = {};
      if (timeRange === 'custom') {
        filters.date_from = dateRange.from?.toISOString().split('T')[0];
        filters.date_to = dateRange.to?.toISOString().split('T')[0];
      } else {
        const days = parseInt(timeRange.replace('d', ''));
        filters.date_from = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        filters.date_to = new Date().toISOString().split('T')[0];
      }

      const response = await paymentService.getPaymentAnalytics(filters);
      if (response.success) {
        setStatistics(response.data);
      }
    } catch (error) {
      console.error('Error loading analytics data:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const getCancellationTypeData = () => {
    if (!statistics) return [];
    
    return [
      {
        name: 'Early Cancellations',
        value: statistics.early_cancellations || 0,
        amount: statistics.early_cancellations * (statistics.total_customer_refunds / statistics.total_refunds || 0),
        color: '#0088FE'
      },
      {
        name: 'Late Cancellations', 
        value: statistics.late_cancellations || 0,
        amount: statistics.late_cancellations * (statistics.total_customer_refunds / statistics.total_refunds || 0),
        color: '#FF8042'
      }
    ];
  };

  const getRevenueBreakdown = () => {
    if (!statistics) return [];
    
    return [
      {
        name: 'Service Charges',
        value: statistics.total_service_charges || 0,
        percentage: ((statistics.total_service_charges || 0) / (statistics.total_original_amount || 1)) * 100
      },
      {
        name: 'Customer Refunds',
        value: statistics.total_customer_refunds || 0,
        percentage: ((statistics.total_customer_refunds || 0) / (statistics.total_original_amount || 1)) * 100
      },
      {
        name: 'Farmer Allocation',
        value: statistics.total_farmer_allocation || 0,
        percentage: ((statistics.total_farmer_allocation || 0) / (statistics.total_original_amount || 1)) * 100
      }
    ];
  };

  const getSuccessRate = () => {
    if (!statistics || statistics.total_refunds === 0) return 0;
    return ((statistics.successful_refunds || 0) / statistics.total_refunds) * 100;
  };

  if (loading) {
    return (
      <SidebarLayout>
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="text-center">
            <RefreshCw className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-500">Loading payment analytics...</p>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Payment Analytics</h1>
            <p className="text-gray-500">Insights into refunds and cancellation patterns</p>
          </div>
          <div className="flex items-center space-x-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
            {timeRange === 'custom' && (
              <DatePickerWithRange
                date={dateRange}
                setDate={setDateRange}
              />
            )}
            <Button onClick={loadAnalyticsData} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Refund Volume</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatPrice(statistics.total_original_amount || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  From {statistics.total_refunds || 0} cancellations
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Platform Revenue</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatPrice(statistics.total_service_charges || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  5% service charges
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Cancellation Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(statistics.avg_hours_to_cancellation || 0).toFixed(1)}h
                </div>
                <p className="text-xs text-muted-foreground">
                  Average hours before cancellation
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {getSuccessRate().toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Successful refund processing
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Charts and Analytics */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="cancellation-types">Cancellation Types</TabsTrigger>
            <TabsTrigger value="revenue-breakdown">Revenue Breakdown</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Cancellation Types Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Cancellation Types Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={getCancellationTypeData()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {getCancellationTypeData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Revenue Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Flow Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={getRevenueBreakdown()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatPrice(value)} />
                      <Bar dataKey="value" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Early Cancellations</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {statistics?.early_cancellations || 0}
                      </p>
                      <p className="text-xs text-gray-500">Within 12 hours</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Late Cancellations</p>
                      <p className="text-2xl font-bold text-red-600">
                        {statistics?.late_cancellations || 0}
                      </p>
                      <p className="text-xs text-gray-500">After 12 hours</p>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-red-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Failed Refunds</p>
                      <p className="text-2xl font-bold text-gray-600">
                        {statistics?.failed_refunds || 0}
                      </p>
                      <p className="text-xs text-gray-500">Need attention</p>
                    </div>
                    <XCircle className="h-8 w-8 text-gray-500" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="cancellation-types" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Cancellation Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Early vs Late Comparison */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold text-green-700 mb-2">Early Cancellations (≤12 hours)</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Count:</span>
                          <span className="font-medium">{statistics?.early_cancellations || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Customer gets:</span>
                          <span className="font-medium text-green-600">95% refund</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Platform keeps:</span>
                          <span className="font-medium">5% service charge</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Farmer gets:</span>
                          <span className="font-medium">0%</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold text-red-700 mb-2">Late Cancellations (&gt;12 hours)</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Count:</span>
                          <span className="font-medium">{statistics?.late_cancellations || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Customer gets:</span>
                          <span className="font-medium text-orange-600">65% refund</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Platform keeps:</span>
                          <span className="font-medium">5% service charge</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Farmer gets:</span>
                          <span className="font-medium text-blue-600">30% compensation</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="revenue-breakdown" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Financial Impact Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Revenue Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <DollarSign className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Total Order Value</p>
                      <p className="text-xl font-bold">
                        {formatPrice(statistics?.total_original_amount || 0)}
                      </p>
                    </div>

                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <TrendingUp className="h-8 w-8 text-green-500 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Platform Revenue</p>
                      <p className="text-xl font-bold text-green-600">
                        {formatPrice(statistics?.total_service_charges || 0)}
                      </p>
                    </div>

                    <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <TrendingDown className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Customer Refunds</p>
                      <p className="text-xl font-bold text-orange-600">
                        {formatPrice(statistics?.total_customer_refunds || 0)}
                      </p>
                    </div>

                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <Users className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Farmer Compensation</p>
                      <p className="text-xl font-bold text-purple-600">
                        {formatPrice(statistics?.total_farmer_allocation || 0)}
                      </p>
                    </div>
                  </div>

                  {/* Percentage Breakdown */}
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-4">Revenue Distribution</h4>
                    <div className="space-y-3">
                      {getRevenueBreakdown().map((item, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-sm font-medium">{item.name}</span>
                          <div className="flex items-center space-x-3">
                            <div className="w-32 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-500 h-2 rounded-full" 
                                style={{ width: `${item.percentage}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium w-16 text-right">
                              {item.percentage.toFixed(1)}%
                            </span>
                            <span className="text-sm font-bold w-24 text-right">
                              {formatPrice(item.value)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </SidebarLayout>
  );
}