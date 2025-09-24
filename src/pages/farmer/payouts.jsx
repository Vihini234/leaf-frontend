import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { 
  DollarSign, 
  TrendingUp, 
  Clock, 
  AlertCircle,
  CheckCircle,
  RefreshCcw,
  Calendar,
  Filter,
  Download,
  Info,
  Wallet
} from 'lucide-react';
import SidebarLayout from '@/components/layouts/SidebarLayout';
import paymentService from '@/lib/services/paymentService';
import { useCurrency } from '@/lib/currency';
import { useAuth } from '@/lib/hooks/useAuth';

export default function FarmerPayoutsDashboard() {
  const { user } = useAuth();
  const { formatPrice } = useCurrency();
  const [payouts, setPayouts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    dateRange: null,
    type: 'all'
  });

  useEffect(() => {
    if (user?.id) {
      fetchPayouts();
      fetchStats();
    }
  }, [user?.id, filters]);

  const fetchPayouts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await paymentService.getMyPayouts(filters.status === 'all' ? null : filters.status);
      setPayouts(response || []);
    } catch (error) {
      console.error('Error fetching payouts:', error);
      setPayouts([]);
    } finally {
      setLoading(false);
    }
  }, [filters.status]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await paymentService.getFarmerPayoutStats();
      setStats(response || null);
    } catch (error) {
      console.error('Error fetching payout stats:', error);
      setStats(null);
    }
  }, []);

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { variant: 'secondary', icon: Clock, label: 'Pending' },
      processed: { variant: 'default', icon: CheckCircle, label: 'Processed' },
      paid: { variant: 'success', icon: CheckCircle, label: 'Paid' },
      failed: { variant: 'destructive', icon: AlertCircle, label: 'Failed' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const getPayoutTypeBadge = (type) => {
    const typeConfig = {
      regular: { variant: 'default', label: 'Regular Sale' },
      cancellation_compensation: { variant: 'secondary', label: 'Cancellation Compensation' },
      bonus: { variant: 'success', label: 'Bonus' }
    };
    
    const config = typeConfig[type] || typeConfig.regular;
    
    return (
      <Badge variant={config.variant}>
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && !payouts.length) {
    return (
      <SidebarLayout role="farmer" title="Payouts" subtitle="Loading your payout information...">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCcw className="h-8 w-8 animate-spin mx-auto mb-2" />
            <p>Loading your payouts...</p>
          </div>
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout role="farmer" title="Payouts" subtitle="View and manage your earnings and compensation">
      <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                  <p className="text-2xl font-bold">{formatPrice(stats.total_earnings)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">This Month</p>
                  <p className="text-2xl font-bold">{formatPrice(stats.monthly_earnings)}</p>
                  <p className="text-sm text-green-600 flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    +{stats.monthly_growth}%
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Payouts</p>
                  <p className="text-2xl font-bold">{formatPrice(stats.pending_amount)}</p>
                  <p className="text-sm text-gray-600">{stats.pending_count} payments</p>
                </div>
                <Clock className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Compensation</p>
                  <p className="text-2xl font-bold">{formatPrice(stats.cancellation_compensation)}</p>
                  <p className="text-sm text-gray-600">From cancellations</p>
                </div>
                <Wallet className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Info Card */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-medium text-blue-900">Cancellation Compensation</h4>
              <p className="text-sm text-blue-700">
                When customers cancel orders within 12+ hours, you receive 30% of the order value as compensation 
                for prepared products. This helps cover your preparation costs and time invested.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filter Payouts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="min-w-[150px]">
              <label className="text-sm font-medium">Status</label>
              <Select 
                value={filters.status} 
                onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processed">Processed</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="min-w-[150px]">
              <label className="text-sm font-medium">Type</label>
              <Select 
                value={filters.type} 
                onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="regular">Regular Sales</SelectItem>
                  <SelectItem value="cancellation_compensation">Cancellation Compensation</SelectItem>
                  <SelectItem value="bonus">Bonus</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="min-w-[200px]">
              <label className="text-sm font-medium">Date Range</label>
              <DatePickerWithRange
                value={filters.dateRange}
                onChange={(range) => setFilters(prev => ({ ...prev, dateRange: range }))}
              />
            </div>
            
            <div className="flex items-end">
              <Button variant="outline" onClick={() => setFilters({ status: 'all', dateRange: null, type: 'all' })}>
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payouts Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Payout History</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All Payouts</TabsTrigger>
              <TabsTrigger value="compensation">Compensation</TabsTrigger>
              <TabsTrigger value="regular">Regular Sales</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-4">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payouts.map((payout) => (
                      <TableRow key={payout.id}>
                        <TableCell>{formatDate(payout.created_at)}</TableCell>
                        <TableCell className="font-medium">
                          {payout.order_id ? `#${payout.order_id}` : '-'}
                        </TableCell>
                        <TableCell>{getPayoutTypeBadge(payout.type)}</TableCell>
                        <TableCell className="font-medium">{formatPrice(payout.amount)}</TableCell>
                        <TableCell>{getStatusBadge(payout.status)}</TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-600">
                            {payout.type === 'cancellation_compensation' ? (
                              <span>Compensation for cancelled order</span>
                            ) : payout.type === 'regular' ? (
                              <span>Product sale revenue</span>
                            ) : (
                              <span>{payout.description || 'Additional payout'}</span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {payouts.length === 0 && (
                <div className="text-center py-8">
                  <Wallet className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">No payouts found</p>
                  <p className="text-sm text-gray-400 mt-1">Your earnings will appear here once you start receiving orders</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="compensation" className="mt-4">
              <div className="space-y-4">
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h4 className="font-medium text-purple-900 mb-2">How Cancellation Compensation Works</h4>
                  <ul className="text-sm text-purple-700 space-y-1">
                    <li>• Orders cancelled within 12 hours: No compensation (5% customer fee only)</li>
                    <li>• Orders cancelled after 12 hours: You receive 30% of order value</li>
                    <li>• Compensation is automatically processed within 24 hours</li>
                    <li>• This helps cover preparation costs and time invested</li>
                  </ul>
                </div>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Original Amount</TableHead>
                        <TableHead>Compensation</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Cancellation Time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payouts.filter(p => p.type === 'cancellation_compensation').map((payout) => (
                        <TableRow key={payout.id}>
                          <TableCell>{formatDate(payout.created_at)}</TableCell>
                          <TableCell className="font-medium">{payout.order_id ? `#${payout.order_id}` : '-'}</TableCell>
                          <TableCell>{formatPrice(payout.original_order_amount || 0)}</TableCell>
                          <TableCell className="font-medium text-green-600">{formatPrice(payout.amount)}</TableCell>
                          <TableCell>{getStatusBadge(payout.status)}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <span className="font-medium">
                                {payout.hours_after_order ? `${payout.hours_after_order}h after order` : 'Late cancellation'}
                              </span>
                              <br />
                              <span className="text-gray-500">
                                {payout.hours_after_order ? 'Late cancellation' : 'Cancellation compensation'}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="regular" className="mt-4">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Products</TableHead>
                      <TableHead>Revenue</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payouts.filter(p => p.type === 'regular').map((payout) => (
                      <TableRow key={payout.id}>
                        <TableCell>{formatDate(payout.created_at)}</TableCell>
                        <TableCell className="font-medium">{payout.order_id ? `#${payout.order_id}` : '-'}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {payout.product_names || 'Various products'}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{formatPrice(payout.amount)}</TableCell>
                        <TableCell>{getStatusBadge(payout.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
    </SidebarLayout>
  );
}