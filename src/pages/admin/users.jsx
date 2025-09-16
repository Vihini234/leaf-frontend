import React, { useState, useEffect, useCallback } from 'react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import {
  Users,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  UserCheck,
  UserX,
  RefreshCw,
  Phone,
  MapPin,
  Calendar,
  User,
  UserPlus,
  Pause,
  Shield,
  Truck,
  Tractor
} from 'lucide-react';
import userService from '@/lib/services/userService';

const ROLE_COLORS = {
  'admin': 'bg-red-100 text-red-800 border-red-200',
  'farmer': 'bg-green-100 text-green-800 border-green-200',
  'customer': 'bg-blue-100 text-blue-800 border-blue-200',
  'delivery-agent': 'bg-purple-100 text-purple-800 border-purple-200',
  'delivery_agent': 'bg-purple-100 text-purple-800 border-purple-200' // Backend uses underscore
};

const ROLE_LABELS = {
  'admin': 'Administrator',
  'farmer': 'Farmer',
  'customer': 'Customer',
  'delivery-agent': 'Delivery Agent',
  'delivery_agent': 'Delivery Agent' // Backend uses underscore
};

const ROLE_ICONS = {
  'admin': Shield,
  'farmer': Tractor,
  'customer': User,
  'delivery-agent': Truck,
  'delivery_agent': Truck // Backend uses underscore
};

const STATUS_COLORS = {
  'active': 'bg-green-100 text-green-800 border-green-300',
  'inactive': 'bg-gray-100 text-gray-800 border-gray-300',
  'banned': 'bg-red-100 text-red-800 border-red-300'
};

function UserCard({ user, onEdit, onDelete, onToggleStatus, onSuspendUser, onViewDetails }) {
  const RoleIcon = ROLE_ICONS[user.role] || User;
  const isBanned = user.status === 'banned';
  const isInactive = user.status === 'inactive';
  
  return (
    <Card className={`group w-full hover:shadow-lg transition-all duration-200 flex flex-col ${
      isBanned 
        ? 'border-red-200 bg-red-50 hover:border-red-300' 
        : isInactive
        ? 'border-gray-200 bg-gray-50 hover:border-gray-300'
        : 'hover:border-primary/20'
    }`}>
      <CardContent className="p-3 sm:p-4 flex-1">
        <div className="flex items-start gap-2 sm:gap-3">
          {/* Role icon with background */}
          <div className={`flex-shrink-0 p-1.5 sm:p-2 rounded-lg transition-colors ${
            isBanned 
              ? 'bg-red-100 group-hover:bg-red-200' 
              : isInactive
              ? 'bg-gray-100 group-hover:bg-gray-200'
              : 'bg-muted/50 group-hover:bg-primary/10'
          }`}>
            <RoleIcon className={`h-5 w-5 sm:h-6 sm:w-6 transition-colors ${
              isBanned
                ? 'text-red-600 group-hover:text-red-700'
                : isInactive
                ? 'text-gray-600 group-hover:text-gray-700'
                : 'text-muted-foreground group-hover:text-primary'
            }`} />
          </div>
          
          {/* User information */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 sm:gap-2 mb-1">
              <h3 className={`font-semibold text-xs sm:text-sm truncate ${
                isBanned ? 'text-red-800' : isInactive ? 'text-gray-700' : ''
              }`}>{user.name}</h3>
              {user.status === 'active' && (
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse flex-shrink-0" title="Active"></div>
              )}
              {user.status === 'banned' && (
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full flex-shrink-0" title="Banned"></div>
              )}
              {user.status === 'inactive' && (
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-500 rounded-full flex-shrink-0" title="Inactive"></div>
              )}
            </div>
            <p className={`text-xs truncate mb-0.5 ${
              isBanned ? 'text-red-700' : isInactive ? 'text-gray-600' : 'text-muted-foreground'
            }`}>{user.email}</p>
            {user.phone && (
              <p className={`text-xs truncate hidden sm:block ${
                isBanned ? 'text-red-600' : isInactive ? 'text-gray-600' : 'text-muted-foreground'
              }`}>{user.phone}</p>
            )}
          </div>
        </div>
      </CardContent>

      {/* Action buttons - Attached to bottom with no padding */}
      <div className={`flex items-center justify-center gap-0.5 sm:gap-1 p-2 border-t ${
        isBanned
          ? 'bg-red-100 border-red-200'
          : isInactive
          ? 'bg-gray-100 border-gray-200'
          : 'bg-muted/20 border-border/50'
      }`}>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => onViewDetails(user)} 
          className="h-6 w-6 sm:h-8 sm:w-8 p-0 hover:bg-background"
          title="View Details"
        >
          <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
        </Button>
        
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => onEdit(user)} 
          className="h-6 w-6 sm:h-8 sm:w-8 p-0 hover:bg-background"
          title="Edit User"
        >
          <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
        </Button>
        
        {/* Active/Inactive Toggle - Only show if not banned */}
        {user.status !== 'banned' && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => onToggleStatus(user)}
            className={`h-6 w-6 sm:h-8 sm:w-8 p-0 hover:bg-background ${
              user.status === 'active' 
                ? 'text-orange-600 hover:text-orange-700' 
                : 'text-green-600 hover:text-green-700'
            }`}
            title={user.status === 'active' ? 'Deactivate User' : 'Activate User'}
          >
            {user.status === 'active' 
              ? <Pause className="h-3 w-3 sm:h-4 sm:w-4" /> 
              : <UserCheck className="h-3 w-3 sm:h-4 sm:w-4" />
            }
          </Button>
        )}
        
        {/* Suspend/Unsuspend Button */}
        {user.status === 'banned' ? (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => onSuspendUser(user)}
            className="h-6 w-6 sm:h-8 sm:w-8 p-0 hover:bg-background text-green-600 hover:text-green-700"
            title="Unsuspend User"
          >
            <UserCheck className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
        ) : (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm"
                className="h-6 w-6 sm:h-8 sm:w-8 p-0 hover:bg-background text-red-600 hover:text-red-700"
                title="Suspend User"
              >
                <UserX className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Suspend User</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to suspend {user.name}? This will prevent them from accessing the system.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onSuspendUser(user)} className="bg-red-600 hover:bg-red-700">
                  Suspend User
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 w-6 sm:h-8 sm:w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50" 
              title="Delete User"
            >
              <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete User</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete {user.name}? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(user.id)}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Card>
  );
}

function UserForm({ user, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    role: user?.role || 'customer',
    status: user?.status || 'active'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await onSave(formData);
      toast.success(user ? 'User updated successfully' : 'User created successfully');
    } catch (error) {
      toast.error('Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
          />
        </div>
        
        <div>
          <Label htmlFor="role">Role</Label>
          <Select value={formData.role} onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="farmer">Farmer</SelectItem>
              <SelectItem value="delivery-agent">Delivery Agent</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div>
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          value={formData.address}
          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <RefreshCw className="h-4 w-4 mr-2 animate-spin" />}
          {user ? 'Update User' : 'Create User'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('all');
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [itemsPerPage] = useState(12); // Good for grid layout

  const loadUsers = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      
      // Build filters for API call
      const filters = {
        page,
        limit: itemsPerPage
      };
      
      // Add active filters
      if (activeTab !== 'all') {
        // Handle role mapping for backend compatibility
        let roleForBackend = activeTab;
        if (activeTab === 'delivery-agent') {
          roleForBackend = 'delivery_agent';
        }
        filters.role = roleForBackend;
      } else if (roleFilter !== 'all') {
        // Handle role mapping for backend compatibility  
        let roleForBackend = roleFilter;
        if (roleFilter === 'delivery-agent') {
          roleForBackend = 'delivery_agent';
        }
        filters.role = roleForBackend;
      }
      
      if (statusFilter !== 'all') {
        filters.status = statusFilter;
      }
      
      if (searchTerm.trim()) {
        filters.search = searchTerm.trim();
      }
      
      const response = await userService.getAllUsers(filters);
      if (response.success) {
        setUsers(response.data);
        setFilteredUsers(response.data);
        
        // Update pagination state
        if (response.pagination) {
          setCurrentPage(response.pagination.current_page);
          setTotalPages(response.pagination.total_pages);
          setTotalUsers(response.pagination.total_items);
        } else {
          // Set default pagination for when backend doesn't return pagination
          setCurrentPage(1);
          setTotalPages(Math.ceil(response.data.length / itemsPerPage));
          setTotalUsers(response.data.length);
        }
      } else {
        throw new Error(response.message || 'Failed to load users');
      }
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load users: ' + (error.message || 'Unknown error'));
      // Reset to empty state on error
      setUsers([]);
      setFilteredUsers([]);
      setTotalUsers(0);
    } finally {
      setLoading(false);
    }
  }, [activeTab, roleFilter, statusFilter, searchTerm, itemsPerPage]);

  const handleCreateUser = () => {
    setEditingUser(null);
    setShowUserForm(true);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowUserForm(true);
  };

  const handleSaveUser = async (userData) => {
    if (editingUser) {
      await userService.updateUser(editingUser.id, userData);
    } else {
      await userService.createUser(userData);
    }
    setShowUserForm(false);
    setEditingUser(null);
    await loadUsers(currentPage);
  };

  const handleDeleteUser = async (userId) => {
    try {
      await userService.deleteUser(userId);
      toast.success('User deleted successfully');
      await loadUsers(currentPage);
    } catch {
      toast.error('Failed to delete user');
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      // Toggle between active and inactive only
      const newStatus = user.status === 'active' ? 'inactive' : 'active';
      await userService.updateUser(user.id, { status: newStatus });
      toast.success(`User ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
      await loadUsers(currentPage);
    } catch {
      toast.error('Failed to update user status');
    }
  };

  const handleSuspendUser = async (user) => {
    try {
      const newStatus = user.status === 'banned' ? 'active' : 'banned';
      await userService.updateUser(user.id, { status: newStatus });
      toast.success(`User ${newStatus === 'banned' ? 'suspended' : 'unsuspended'} successfully`);
      await loadUsers(currentPage);
    } catch {
      toast.error('Failed to update user status');
    }
  };

  const handleViewDetails = (user) => {
    setViewingUser(user);
  };

  useEffect(() => {
    loadUsers(1); // Load first page on component mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload data when filters change (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setCurrentPage(1); // Reset to first page when filters change
      loadUsers(1);
    }, 300); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [searchTerm, roleFilter, statusFilter, activeTab, loadUsers]);

  // Remove the old filtering useEffect since we're now doing server-side filtering
  // This avoids double filtering and improves performance

  // Pagination handlers
  const handlePageChange = (page) => {
    setCurrentPage(page);
    loadUsers(page);
  };

  const handleRefresh = () => {
    loadUsers(currentPage);
  };

  // Since we're doing server-side filtering, we don't need local getTabCounts
  // The counts will be handled by the server pagination response

  if (loading) {
    return (
      <SidebarLayout role="admin" title="User Management" subtitle="Manage system users">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout role="admin" title="User Management" subtitle="Manage system users">
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="farmer">Farmer</SelectItem>
                <SelectItem value="customer">Customer</SelectItem>
                <SelectItem value="delivery-agent">Delivery Agent</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
            
            <Button onClick={handleRefresh} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
            
            <Dialog open={showUserForm} onOpenChange={setShowUserForm}>
              <DialogTrigger asChild>
                <Button onClick={handleCreateUser}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingUser ? 'Edit User' : 'Create New User'}
                  </DialogTitle>
                </DialogHeader>
                <UserForm
                  user={editingUser}
                  onSave={handleSaveUser}
                  onCancel={() => setShowUserForm(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">
              All {totalUsers > 0 && `(${totalUsers})`}
            </TabsTrigger>
            <TabsTrigger value="admin">
              Admins
            </TabsTrigger>
            <TabsTrigger value="farmer">
              Farmers
            </TabsTrigger>
            <TabsTrigger value="customer">
              Customers
            </TabsTrigger>
            <TabsTrigger value="delivery-agent">
              Agents
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            {filteredUsers.length === 0 && !loading ? (
              <div className="text-center py-8">
                <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-lg font-semibold mb-2">No Users Found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || roleFilter !== 'all' || statusFilter !== 'all'
                    ? 'No users match your current filters.' 
                    : 'No users found in the system.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
                  {filteredUsers.map((user) => (
                    <UserCard
                      key={user.id}
                      user={user}
                      onEdit={handleEditUser}
                      onDelete={handleDeleteUser}
                      onToggleStatus={handleToggleStatus}
                      onSuspendUser={handleSuspendUser}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
                </div>

                {/* Pagination Controls */}
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalUsers)} of {totalUsers} users
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    
                    {/* Page numbers */}
                    <div className="flex gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        
                        return (
                          <Button
                            key={pageNum}
                            variant={currentPage === pageNum ? "default" : "outline"}
                            size="sm"
                            className="w-10"
                            onClick={() => handlePageChange(pageNum)}
                          >
                            {pageNum}
                          </Button>
                        );
                      })}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* User Details Dialog */}
        <Dialog open={!!viewingUser} onOpenChange={() => setViewingUser(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>User Details</DialogTitle>
            </DialogHeader>
            {viewingUser && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {React.createElement(ROLE_ICONS[viewingUser.role] || User, { className: "h-8 w-8" })}
                  <div>
                    <h3 className="font-semibold">{viewingUser.name}</h3>
                    <p className="text-sm text-muted-foreground">{viewingUser.email}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="font-medium">Role:</span>
                    <div className={`px-3 py-1 rounded-full text-xs font-medium border ${ROLE_COLORS[viewingUser.role]} flex items-center gap-1`}>
                      {React.createElement(ROLE_ICONS[viewingUser.role] || User, { className: "h-3 w-3" })}
                      {ROLE_LABELS[viewingUser.role]}
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Status:</span>
                    <Badge className={STATUS_COLORS[viewingUser.status]}>
                      {viewingUser.status}
                    </Badge>
                  </div>
                  {viewingUser.phone && (
                    <div className="flex justify-between">
                      <span className="font-medium">Phone:</span>
                      <span>{viewingUser.phone}</span>
                    </div>
                  )}
                  {viewingUser.address && (
                    <div className="flex justify-between">
                      <span className="font-medium">Address:</span>
                      <span className="text-right">{viewingUser.address}</span>
                    </div>
                  )}
                  {viewingUser.district_name && (
                    <div className="flex justify-between">
                      <span className="font-medium">District:</span>
                      <span>{viewingUser.district_name}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="font-medium">Joined:</span>
                    <span>{new Date(viewingUser.created_at).toLocaleDateString()}</span>
                  </div>
                  {viewingUser.updated_at && viewingUser.updated_at !== viewingUser.created_at && (
                    <div className="flex justify-between">
                      <span className="font-medium">Last Updated:</span>
                      <span>{new Date(viewingUser.updated_at).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                {/* Action buttons in the dialog */}
                <div className="flex gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => {
                    setViewingUser(null);
                    handleEditUser(viewingUser);
                  }}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit User
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setViewingUser(null);
                      handleToggleStatus(viewingUser);
                    }}
                  >
                    {viewingUser.status === 'active' ? (
                      <>
                        <UserX className="h-4 w-4 mr-2" />
                        Suspend
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-4 w-4 mr-2" />
                        Activate
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </SidebarLayout>
  );
}