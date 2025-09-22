import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Search, 
  RefreshCw, 
  Eye, 
  Filter,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  Receipt,
  AlertCircle,
  CheckCircle,
  XCircle,
  Calendar
} from 'lucide-react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { useCurrency } from '@/lib/currency';
import paymentService from '@/lib/services/paymentService';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

export default function AdminRefundManagement() {
  const { t } = useTranslation();
  const { formatCurrency } = useCurrency();
  
  const [refunds, setRefunds] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [farmerPayouts, setFarmerPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRefund, setSelectedRefund] = useState(null);
  const [showRefundDetails, setShowRefundDetails] = useState(false);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  useEffect(() => {
    loadRefundData();
  }, []);

  const loadRefundData = async () => {
    try {
      setLoading(true);
      
      // Load pending refunds, statistics, and farmer payouts in parallel
      const [refundsRes, statsRes, payoutsRes] = await Promise.all([
        paymentService.getPendingRefunds(),
        paymentService.getRefundStatistics(),
        paymentService.getFarmerPayouts()
      ]);

      setRefunds(refundsRes.data || []);
      setStatistics(statsRes.data || {});
      setFarmerPayouts(payoutsRes.data || []);
    } catch (error) {
      console.error('Error loading refund data:', error);
      toast.error('Failed to load refund data');
    } finally {
      setLoading(false);
    }
  };

  const handleViewRefundDetails = async (refundId) => {
    try {
      const response = await paymentService.getRefundDetails(refundId);
      if (response.success) {
        setSelectedRefund(response.data);
        setShowRefundDetails(true);
      }
    } catch (error) {
      console.error('Error loading refund details:', error);
      toast.error('Failed to load refund details');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfigs = {
      pending: { variant: 'secondary', label: 'Pending' },
      processing: { variant: 'default', label: 'Processing' },
      succeeded: { variant: 'success', label: 'Completed' },
      failed: { variant: 'destructive', label: 'Failed' },
      cancelled: { variant: 'outline', label: 'Cancelled' }
    };
    
    const config = statusConfigs[status] || statusConfigs.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getRefundTypeBadge = (type) => {
    const typeConfigs = {
      early_cancellation: { variant: 'default', label: 'Early Cancellation', color: 'text-blue-600' },
      late_cancellation: { variant: 'destructive', label: 'Late Cancellation', color: 'text-red-600' },
      full_refund: { variant: 'success', label: 'Full Refund', color: 'text-green-600' }
    };
    
    const config = typeConfigs[type] || typeConfigs.full_refund;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredRefunds = refunds.filter(refund => {
    const matchesSearch = refund.order_id?.toString().includes(searchTerm) ||
                         refund.customer_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || refund.gateway_refund_status === statusFilter;
    const matchesType = typeFilter === 'all' || refund.refund_type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  if (loading) {
    return (
      <SidebarLayout>
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="text-center">
            <RefreshCw className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-500">Loading refund data...</p>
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
            <h1 className="text-3xl font-bold tracking-tight">Refund Management</h1>
            <p className="text-gray-500">Manage order cancellations and refunds</p>
          </div>
          <Button onClick={loadRefundData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Statistics Cards */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Refunds</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{statistics.total_refunds || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {statistics.early_cancellations || 0} early, {statistics.late_cancellations || 0} late
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Refunded</CardTitle>
                <TrendingDown className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(statistics.total_customer_refunds || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  To customers
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Service Charges</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(statistics.total_service_charges || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Platform revenue
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Farmer Compensation</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(statistics.total_farmer_allocation || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Late cancellation compensation
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content */}
        <Tabs defaultValue="refunds" className="space-y-4">
          <TabsList>
            <TabsTrigger value="refunds">Refund Transactions</TabsTrigger>
            <TabsTrigger value="payouts">Farmer Payouts</TabsTrigger>
          </TabsList>

          <TabsContent value="refunds" className="space-y-4">
            {/* Filters */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search by order ID or customer..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="max-w-sm"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="succeeded">Completed</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="early_cancellation">Early</SelectItem>
                      <SelectItem value="late_cancellation">Late</SelectItem>
                      <SelectItem value="full_refund">Full Refund</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Refunds Table */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Original Amount</TableHead>
                      <TableHead>Refund Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRefunds.map((refund) => (
                      <TableRow key={refund.id}>
                        <TableCell className="font-medium">#{refund.order_id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{refund.customer_name}</div>
                            <div className="text-sm text-gray-500">{refund.customer_email}</div>
                          </div>
                        </TableCell>
                        <TableCell>{getRefundTypeBadge(refund.refund_type)}</TableCell>
                        <TableCell>{formatCurrency(refund.original_amount)}</TableCell>
                        <TableCell className="text-green-600 font-medium">
                          {formatCurrency(refund.customer_refund_amount)}
                        </TableCell>
                        <TableCell>{getStatusBadge(refund.gateway_refund_status)}</TableCell>
                        <TableCell className="text-sm">
                          {formatDate(refund.created_at)}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewRefundDetails(refund.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                {filteredRefunds.length === 0 && (
                  <div className="text-center py-8">
                    <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No refunds found</h3>
                    <p className="text-gray-500">No refund transactions match your current filters.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payouts" className="space-y-4">
            {/* Farmer Payouts Table */}
            <Card>
              <CardHeader>
                <CardTitle>Farmer Compensation Payouts</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Farmer</TableHead>
                      <TableHead>Order Amount</TableHead>
                      <TableHead>Payout Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {farmerPayouts.map((payout) => (
                      <TableRow key={payout.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{payout.farmer_name}</div>
                            <div className="text-sm text-gray-500">{payout.farmer_email}</div>
                          </div>
                        </TableCell>
                        <TableCell>{formatCurrency(payout.order_amount)}</TableCell>
                        <TableCell className="text-green-600 font-medium">
                          {formatCurrency(payout.payout_amount)}
                        </TableCell>
                        <TableCell>{getStatusBadge(payout.payout_status)}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{payout.payout_method}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {formatDate(payout.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                {farmerPayouts.length === 0 && (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No payouts found</h3>
                    <p className="text-gray-500">No farmer compensation payouts available.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Refund Details Dialog */}
        <Dialog open={showRefundDetails} onOpenChange={setShowRefundDetails}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Refund Transaction Details</DialogTitle>
            </DialogHeader>
            
            {selectedRefund && (
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Order ID</label>
                    <p className="text-lg font-semibold">#{selectedRefund.order_id}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Refund Type</label>
                    <div className="mt-1">{getRefundTypeBadge(selectedRefund.refund_type)}</div>
                  </div>
                </div>

                {/* Amounts */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Amount Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span>Original Order Amount:</span>
                      <span className="font-medium">{formatCurrency(selectedRefund.original_amount)}</span>
                    </div>
                    <div className="flex justify-between text-red-600">
                      <span>Service Charge (5%):</span>
                      <span className="font-medium">-{formatCurrency(selectedRefund.service_charge)}</span>
                    </div>
                    {selectedRefund.farmer_allocation > 0 && (
                      <div className="flex justify-between text-orange-600">
                        <span>Farmer Compensation (30%):</span>
                        <span className="font-medium">-{formatCurrency(selectedRefund.farmer_allocation)}</span>
                      </div>
                    )}
                    <div className="border-t pt-2">
                      <div className="flex justify-between text-lg font-semibold text-green-600">
                        <span>Customer Refund:</span>
                        <span>{formatCurrency(selectedRefund.customer_refund_amount)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Timing Info */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Timing Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span>Hours Elapsed:</span>
                      <span className="font-medium">{selectedRefund.hours_elapsed} hours</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Processed At:</span>
                      <span>{formatDate(selectedRefund.processed_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Gateway Status:</span>
                      <span>{getStatusBadge(selectedRefund.gateway_refund_status)}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Farmer Payouts */}
                {selectedRefund.farmer_payouts && selectedRefund.farmer_payouts.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Associated Farmer Payouts</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {selectedRefund.farmer_payouts.map((payout) => (
                          <div key={payout.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span>{payout.farmer_name}</span>
                            <div className="text-right">
                              <div className="font-medium">{formatCurrency(payout.payout_amount)}</div>
                              <div className="text-sm text-gray-500">{getStatusBadge(payout.payout_status)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </SidebarLayout>
  );
}