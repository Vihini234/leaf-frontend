import React, { useState, useEffect } from 'react';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { 
  RefreshCcw, 
  DollarSign, 
  AlertCircle, 
  CheckCircle,
  Clock,
  Filter,
  Search,
  Download,
  Eye,
  Calendar,
  Users,
  TrendingUp
} from 'lucide-react';
import { paymentService } from '@/lib/services';
import { useCurrency } from '@/lib/currency';
import { useTranslation } from 'react-i18next';

export function AdminRefundManagement() {
  const { t } = useTranslation();
  const { formatPrice } = useCurrency();
  const [refunds, setRefunds] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRefund, setSelectedRefund] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    dateRange: null,
    searchTerm: ''
  });

  useEffect(() => {
    fetchRefunds();
    fetchStats();
  }, [filters]);

  const fetchRefunds = async () => {
    try {
      setLoading(true);
      const response = await paymentService.getRefunds(filters);
      if (response.success) {
        setRefunds(response.data);
      }
    } catch (error) {
      console.error('Error fetching refunds:', error);
      // Use empty array for now
      setRefunds([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await paymentService.getRefundStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching refund stats:', error);
      // Use default stats
      setStats({
        total_refunds: 0,
        total_amount: 0,
        pending_refunds: 0,
        processed_refunds: 0
      });
    }
  };

  const handleProcessRefund = async (refundId, action) => {
    try {
      const response = await paymentService.processRefund(refundId, { action });
      if (response.success) {
        fetchRefunds();
        fetchStats();
        setSelectedRefund(null);
      }
    } catch (error) {
      console.error('Error processing refund:', error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { variant: 'secondary', icon: Clock, label: 'Pending' },
      approved: { variant: 'success', icon: CheckCircle, label: 'Approved' },
      processed: { variant: 'default', icon: CheckCircle, label: 'Processed' },
      rejected: { variant: 'destructive', icon: AlertCircle, label: 'Rejected' }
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && !refunds.length) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCcw className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p>Loading refunds...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Refunds</p>
                  <p className="text-2xl font-bold">{stats.total_refunds}</p>
                </div>
                <RefreshCcw className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Refund Amount</p>
                  <p className="text-2xl font-bold">{formatPrice(stats.total_amount)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold">{stats.pending_refunds}</p>
                </div>
                <Clock className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Processed</p>
                  <p className="text-2xl font-bold">{stats.processed_refunds}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by order ID, customer..."
                  value={filters.searchTerm}
                  onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
            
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
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="processed">Processed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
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
              <Button variant="outline" onClick={() => setFilters({ status: 'all', dateRange: null, searchTerm: '' })}>
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Refunds Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Refund Requests</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Fee</TableHead>
                  <TableHead>Net Refund</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Requested</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {refunds.map((refund) => (
                  <TableRow key={refund.id}>
                    <TableCell className="font-medium">#{refund.order_id}</TableCell>
                    <TableCell>{refund.customer_name}</TableCell>
                    <TableCell>{formatPrice(refund.original_amount)}</TableCell>
                    <TableCell className="text-red-600">-{formatPrice(refund.cancellation_fee)}</TableCell>
                    <TableCell className="font-medium">{formatPrice(refund.refund_amount)}</TableCell>
                    <TableCell>{getStatusBadge(refund.status)}</TableCell>
                    <TableCell>{formatDate(refund.created_at)}</TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedRefund(refund)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          {selectedRefund && (
                            <>
                              <DialogHeader>
                                <DialogTitle>Refund Details - Order #{selectedRefund.order_id}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="text-sm font-medium">Customer</label>
                                    <p>{selectedRefund.customer_name}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Status</label>
                                    <div className="mt-1">{getStatusBadge(selectedRefund.status)}</div>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Original Amount</label>
                                    <p>{formatPrice(selectedRefund.original_amount)}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Cancellation Fee</label>
                                    <p className="text-red-600">{formatPrice(selectedRefund.cancellation_fee)}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Refund Amount</label>
                                    <p className="font-bold">{formatPrice(selectedRefund.refund_amount)}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium">Requested Date</label>
                                    <p>{formatDate(selectedRefund.created_at)}</p>
                                  </div>
                                </div>
                                
                                {selectedRefund.reason && (
                                  <div>
                                    <label className="text-sm font-medium">Cancellation Reason</label>
                                    <p className="mt-1 p-3 bg-gray-50 rounded">{selectedRefund.reason}</p>
                                  </div>
                                )}
                                
                                {selectedRefund.status === 'pending' && (
                                  <div className="flex gap-2 pt-4">
                                    <Button 
                                      onClick={() => handleProcessRefund(selectedRefund.id, 'approve')}
                                      className="flex-1"
                                    >
                                      <CheckCircle className="h-4 w-4 mr-2" />
                                      Approve Refund
                                    </Button>
                                    <Button 
                                      variant="destructive"
                                      onClick={() => handleProcessRefund(selectedRefund.id, 'reject')}
                                      className="flex-1"
                                    >
                                      <AlertCircle className="h-4 w-4 mr-2" />
                                      Reject Refund
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </>
                          )}
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {refunds.length === 0 && (
            <div className="text-center py-8">
              <RefreshCcw className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No refund requests found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}