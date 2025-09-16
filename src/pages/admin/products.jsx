import React, { useState, useEffect } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Package,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  RefreshCw,
  User,
  DollarSign,
  Star,
  Warehouse,
  ShoppingCart,
  ImageIcon,
  Leaf,
  Apple,
  Milk
} from 'lucide-react';
import { useCurrency } from '@/lib/currency';
import productService from '@/lib/services/productService';

const CATEGORY_COLORS = {
  'vegetables': 'bg-green-100 text-green-800',
  'fruits': 'bg-orange-100 text-orange-800',
  'dairy': 'bg-blue-100 text-blue-800',
  'grains': 'bg-yellow-100 text-yellow-800',
  'herbs': 'bg-purple-100 text-purple-800'
};

const CATEGORY_ICONS = {
  'vegetables': Leaf,
  'fruits': Apple,
  'dairy': Milk,
  'grains': Package,
  'herbs': Leaf
};

const STATUS_COLORS = {
  'active': 'bg-green-100 text-green-800',
  'inactive': 'bg-gray-100 text-gray-800',
  'out_of_stock': 'bg-red-100 text-red-800'
};

function ProductCard({ product, onEdit, onDelete, onToggleStatus, onViewDetails }) {
  const { formatPrice } = useCurrency();
  const CategoryIcon = CATEGORY_ICONS[product.category] || Package;
  
  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
              {product.image_url ? (
                <img 
                  src={product.image_url} 
                  alt={product.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <CategoryIcon className="h-8 w-8 text-muted-foreground" />
              )}
            </div>
            <div>
              <CardTitle className="text-lg">{product.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{product.description}</p>
              <div className="flex items-center gap-2 mt-1">
                <User className="h-3 w-3" />
                <span className="text-xs text-muted-foreground">{product.farmer_name}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Badge className={CATEGORY_COLORS[product.category]}>
              {product.category}
            </Badge>
            <Badge className={STATUS_COLORS[product.status]}>
              {product.status.replace('_', ' ')}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Price and Stock Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{formatPrice(product.price_per_unit)}</span>
            <span className="text-muted-foreground">/ {product.unit}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Warehouse className="h-4 w-4 text-muted-foreground" />
            <span>{product.stock_quantity} {product.unit}</span>
          </div>
          
          {product.rating && (
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">({product.review_count} reviews)</span>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            <span>{product.orders_count || 0} orders</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onViewDetails(product)}>
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          
          <Button variant="outline" size="sm" onClick={() => onEdit(product)}>
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Button>
          
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onToggleStatus(product)}
          >
            {product.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Product</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete {product.name}? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(product.id)}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}

function ProductForm({ product, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    category: product?.category || 'vegetables',
    price_per_unit: product?.price_per_unit || '',
    unit: product?.unit || 'kg',
    stock_quantity: product?.stock_quantity || '',
    status: product?.status || 'active'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await onSave(formData);
      toast.success(product ? 'Product updated successfully' : 'Product created successfully');
    } catch {
      toast.error('Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Product Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="category">Category</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="vegetables">Vegetables</SelectItem>
              <SelectItem value="fruits">Fruits</SelectItem>
              <SelectItem value="dairy">Dairy</SelectItem>
              <SelectItem value="grains">Grains</SelectItem>
              <SelectItem value="herbs">Herbs</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label htmlFor="price">Price per Unit</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            value={formData.price_per_unit}
            onChange={(e) => setFormData(prev => ({ ...prev, price_per_unit: e.target.value }))}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="unit">Unit</Label>
          <Select value={formData.unit} onValueChange={(value) => setFormData(prev => ({ ...prev, unit: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select unit" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="kg">Kilogram</SelectItem>
              <SelectItem value="g">Gram</SelectItem>
              <SelectItem value="l">Liter</SelectItem>
              <SelectItem value="ml">Milliliter</SelectItem>
              <SelectItem value="piece">Piece</SelectItem>
              <SelectItem value="dozen">Dozen</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label htmlFor="stock">Stock Quantity</Label>
          <Input
            id="stock"
            type="number"
            value={formData.stock_quantity}
            onChange={(e) => setFormData(prev => ({ ...prev, stock_quantity: e.target.value }))}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="status">Status</Label>
          <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="out_of_stock">Out of Stock</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          rows={3}
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <RefreshCw className="h-4 w-4 mr-2 animate-spin" />}
          {product ? 'Update Product' : 'Create Product'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('all');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await productService.getAllProductsAdmin();
      if (response.success) {
        setProducts(response.data);
        setFilteredProducts(response.data);
      } else {
        throw new Error(response.message || 'Failed to load products');
      }
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = () => {
    setEditingProduct(null);
    setShowProductForm(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const handleSaveProduct = async (productData) => {
    if (editingProduct) {
      await productService.updateProduct(editingProduct.id, productData);
    } else {
      await productService.createProduct(productData);
    }
    setShowProductForm(false);
    setEditingProduct(null);
    await loadProducts();
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await productService.deleteProduct(productId);
      toast.success('Product deleted successfully');
      await loadProducts();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleToggleStatus = async (product) => {
    try {
      const newStatus = product.status === 'active' ? 'inactive' : 'active';
      await productService.updateProduct(product.id, { status: newStatus });
      toast.success(`Product ${newStatus} successfully`);
      await loadProducts();
    } catch {
      toast.error('Failed to update product status');
    }
  };

  const handleViewDetails = (product) => {
    setViewingProduct(product);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Filter products based on search term, category filter, status filter, and active tab
  useEffect(() => {
    let filtered = products;

    // Filter by active tab
    if (activeTab !== 'all') {
      filtered = filtered.filter(product => product.category === activeTab);
    }

    // Filter by category filter (if different from tab)
    if (categoryFilter !== 'all' && categoryFilter !== activeTab) {
      filtered = filtered.filter(product => product.category === categoryFilter);
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(product => product.status === statusFilter);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product => 
        product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.farmer_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  }, [products, searchTerm, categoryFilter, statusFilter, activeTab]);

  const getTabCounts = () => {
    return {
      all: products.length,
      vegetables: products.filter(p => p.category === 'vegetables').length,
      fruits: products.filter(p => p.category === 'fruits').length,
      dairy: products.filter(p => p.category === 'dairy').length,
      grains: products.filter(p => p.category === 'grains').length,
    };
  };

  const counts = getTabCounts();

  if (loading) {
    return (
      <SidebarLayout role="admin" title="Product Management" subtitle="Manage system products">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout role="admin" title="Product Management" subtitle="Manage system products">
      <div className="space-y-6">
        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products by name, description, or farmer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="vegetables">Vegetables</SelectItem>
                <SelectItem value="fruits">Fruits</SelectItem>
                <SelectItem value="dairy">Dairy</SelectItem>
                <SelectItem value="grains">Grains</SelectItem>
                <SelectItem value="herbs">Herbs</SelectItem>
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
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
            
            <Button onClick={loadProducts} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
            
            <Dialog open={showProductForm} onOpenChange={setShowProductForm}>
              <DialogTrigger asChild>
                <Button onClick={handleCreateProduct}>
                  <Package className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingProduct ? 'Edit Product' : 'Create New Product'}
                  </DialogTitle>
                </DialogHeader>
                <ProductForm
                  product={editingProduct}
                  onSave={handleSaveProduct}
                  onCancel={() => setShowProductForm(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">
              All ({counts.all})
            </TabsTrigger>
            <TabsTrigger value="vegetables">
              Vegetables ({counts.vegetables})
            </TabsTrigger>
            <TabsTrigger value="fruits">
              Fruits ({counts.fruits})
            </TabsTrigger>
            <TabsTrigger value="dairy">
              Dairy ({counts.dairy})
            </TabsTrigger>
            <TabsTrigger value="grains">
              Grains ({counts.grains})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Products Found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || categoryFilter !== 'all' || statusFilter !== 'all'
                    ? 'No products match your current filters.' 
                    : 'No products found in the system.'}
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onEdit={handleEditProduct}
                    onDelete={handleDeleteProduct}
                    onToggleStatus={handleToggleStatus}
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Product Details Dialog */}
        <Dialog open={!!viewingProduct} onOpenChange={() => setViewingProduct(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Product Details</DialogTitle>
            </DialogHeader>
            {viewingProduct && (
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center">
                    {viewingProduct.image_url ? (
                      <img 
                        src={viewingProduct.image_url} 
                        alt={viewingProduct.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <ImageIcon className="h-12 w-12 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">{viewingProduct.name}</h3>
                    <p className="text-muted-foreground">{viewingProduct.description}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge className={CATEGORY_COLORS[viewingProduct.category]}>
                        {viewingProduct.category}
                      </Badge>
                      <Badge className={STATUS_COLORS[viewingProduct.status]}>
                        {viewingProduct.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="font-medium">Price:</span>
                    <p>{viewingProduct.price_per_unit} per {viewingProduct.unit}</p>
                  </div>
                  <div>
                    <span className="font-medium">Stock:</span>
                    <p>{viewingProduct.stock_quantity} {viewingProduct.unit}</p>
                  </div>
                  <div>
                    <span className="font-medium">Farmer:</span>
                    <p>{viewingProduct.farmer_name}</p>
                  </div>
                  {viewingProduct.rating && (
                    <div>
                      <span className="font-medium">Rating:</span>
                      <p>{viewingProduct.rating.toFixed(1)} stars ({viewingProduct.review_count} reviews)</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </SidebarLayout>
  );
}