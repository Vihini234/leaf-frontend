import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import SidebarLayout from '@/components/layouts/SidebarLayout.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Trash2, Pencil, Save, RotateCcw, Search } from 'lucide-react';
import { farmerService } from '@/lib/services';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';
import { DataTable } from '@/components/ui/data-table';
import ProductForm from '@/components/farmer/AddEditProduct.jsx';
import { useTranslation } from 'react-i18next';

const FarmerProducts = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [inventoryEdits, setInventoryEdits] = useState({});
  const [savingInventory, setSavingInventory] = useState(null);


  const fetchProducts = useCallback(async (pageIdx = 0, size = 10, search = '') => {
    if (!user?.id) return;
    try {
      const filters = {};
      if (search.trim()) {
        filters.name = search.trim();
        console.log('Searching for products with name:', search.trim());
      }
      
      const response = await farmerService.getProducts({
        farmerId: user.id,
        page: pageIdx + 1,
        limit: size,
        filters,
      });
      if (response.success && Array.isArray(response.data)) {
        setProducts(response.data);
        setTotalItems(response.pagination?.total_items ?? response.data.length);
        setTotalPages(response.pagination?.total_pages ?? 1);
      }
    } catch {
      // Optionally handle error
    }
  }, [user?.id]);

  // Debounce search query
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    if (!user?.id) return;
    fetchProducts(pageIndex, pageSize, debouncedSearchQuery);
  }, [user?.id, pageIndex, pageSize, debouncedSearchQuery, fetchProducts]);

  // Inventory management functions
  const handleInventoryInput = (productId, value) => {
    setInventoryEdits((prev) => ({ ...prev, [productId]: value }));
  };

  const handleSaveInventory = async (productId) => {
    setSavingInventory(productId);
    try {
      const value = inventoryEdits[productId];
      const qty = Number(value);
      if (!Number.isFinite(qty) || qty < 0) {
        toast.error('Invalid quantity');
        setSavingInventory(null);
        return;
      }

      await farmerService.updateInventory(productId, { 
        quantity_available: qty,
        adjustment_type: 'set',
        adjustment_reason: 'Manual adjustment from products page'
      }, user.id);
      
      toast.success('Inventory updated successfully!');
      setInventoryEdits((prev) => ({ ...prev, [productId]: undefined }));
      fetchProducts(pageIndex, pageSize, debouncedSearchQuery);
    } catch (err) {
      toast.error(err.message || 'Failed to update inventory');
    } finally {
      setSavingInventory(null);
    }
  };

  const handleResetInventoryEdit = (productId) => {
    setInventoryEdits((prev) => ({ ...prev, [productId]: undefined }));
  };

  // Search functionality
  const handleSearch = (e) => {
    const value = e.target.value;
    console.log('Search input changed:', value);
    setSearchQuery(value);
    setPageIndex(0); // Reset to first page when searching
  };

  const handleDeleteProduct = async (productId) => {
    setDeletingId(productId);
    try {
      const response = await farmerService.deleteProduct(productId, user.id);
      if (response.success) {
        toast.success('Product deleted successfully!');
        fetchProducts(pageIndex, pageSize, debouncedSearchQuery);
      } else {
        toast.error(response.message || 'Failed to delete product');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to delete product');
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (productId, is_active) => {
    try {
      await farmerService.updateProduct(productId, { is_active }, user?.id);
      fetchProducts(pageIndex, pageSize, debouncedSearchQuery);
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  // DataTable columns
  const columns = [
    {
      header: t('image'),
      accessorKey: 'image_url',
      width: 80,
      cell: ({ row }) => (
        <img
          src={
            row.original.image_url
              ? `${import.meta.env.VITE_IMAGE_HOST_BASE_URL || 'http://localhost:8000'}${row.original.image_url}`
              : `${import.meta.env.VITE_IMAGE_HOST_BASE_URL || 'http://localhost:8000'}/uploads/products/default.jpg`
          }
          alt={row.original.localized_name || row.original.name}
          className="w-14 h-14 object-cover rounded border"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = `${import.meta.env.VITE_IMAGE_HOST_BASE_URL || 'http://localhost:8000'}/uploads/products/default.jpg`;
          }}
        />
      ),
    },
    {
      header: t('productName'),
      accessorKey: 'localized_names',
      cell: ({ row }) =>
        row.original.localized_names?.[i18n.language] ||
        row.original.localized_name ||
        row.original.name,
      width: 180,
    },
    {
      header: t('category'),
      accessorKey: 'category',
      cell: ({ row }) => row.original.category?.name || t('unknownCategory'),
      width: 120,
    },
    {
      header: t('price'),
      accessorKey: 'price',
      cell: ({ row }) => {
        const p = row.original;
        const discount =
          p.discounted_price &&
          parseFloat(p.discounted_price) > 0 &&
          parseFloat(p.discounted_price) < parseFloat(p.price);
        return (
          <span>
            {discount ? (
              <>
                <span className="line-through text-gray-400 mr-1">{p.price}</span>
                <span className="text-green-700 font-bold">{p.discounted_price}</span>
              </>
            ) : (
              p.price
            )}
            {p.amount_per_unit && p.unit && (
              <span className="text-xs text-gray-500 ml-1">
                / {p.amount_per_unit} {p.unit}
              </span>
            )}
          </span>
        );
      },
      width: 120,
    },
    {
      header: t('inventory'),
      accessorKey: 'quantity_available',
      cell: ({ row }) => {
        const productId = row.original.id;
        const currentEdit = inventoryEdits[productId];
        const hasEdit = currentEdit !== undefined;
        const isSaving = savingInventory === productId;
        
        return (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min="0"
              value={hasEdit ? currentEdit : row.original.quantity_available || 0}
              onChange={(e) => handleInventoryInput(productId, e.target.value)}
              className="w-16 h-8 text-sm"
              disabled={isSaving}
            />
            {hasEdit && (
              <>
                <Button
                  size="sm"
                  onClick={() => handleSaveInventory(productId)}
                  disabled={isSaving}
                  className="px-1 h-8"
                >
                  {isSaving ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Save className="h-3 w-3" />
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleResetInventoryEdit(productId)}
                  disabled={isSaving}
                  className="px-1 h-8"
                >
                  <RotateCcw className="h-3 w-3" />
                </Button>
              </>
            )}
          </div>
        );
      },
      width: 140,
    },
    {
      header: t('status'),
      accessorKey: 'is_active',
      cell: ({ row }) => (
        <Switch
          checked={row.original.is_active === 1}
          onCheckedChange={(checked) => handleStatusChange(row.original.id, checked ? 1 : 0)}
        />
      ),
      width: 80,
    },
    {
      header: t('actions'),
      accessorKey: 'actions',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button size="sm" variant="info" onClick={() => setEditProduct(row.original)}>
            <Pencil className="h-4 w-4 mr-1" /> {t('edit')}
          </Button>
          <Button
            size="sm"
            className="bg-red-600 hover:bg-red-700 text-white px-2 py-1"
            disabled={deletingId === row.original.id}
            onClick={() => handleDeleteProduct(row.original.id)}
          >
            {deletingId === row.original.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4 mr-1" />
            )}{' '}
            {t('delete')}
          </Button>
        </div>
      ),
      width: 160,
    },
  ];

  return (
    <SidebarLayout
      role="farmer"
      title={
        <span className="text-xl font-bold text-gray-900 dark:text-white leading-tight">
          {t('myProducts')}
        </span>
      }
      subtitle={t('manageAndViewYourFarmProductsAndInventory') || 'Manage your farm products and inventory'}
    >
      {/* Search Bar */}
      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder={t('searchProducts') || 'Search products...'}
            value={searchQuery}
            onChange={handleSearch}
            className="pl-10"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={products}
        pageIndex={pageIndex}
        pageSize={pageSize}
        pageCount={totalPages}
        totalItems={totalItems}
        onPaginationChange={({ pageIndex: newIdx, pageSize: newSize }) => {
          setPageIndex(newIdx);
          setPageSize(newSize);
        }}
        canAddRows={true}
        onAddRow={() => setShowAddModal(true)}
        addRowText={t('addNewProduct') || 'Add New Product'}
      />
      <ProductForm
        open={!!showAddModal || !!editProduct}
        onOpenChange={() => {
          setShowAddModal(false);
          setEditProduct(null);
        }}
        onProductAdded={() => {
          setPageIndex(0);
          fetchProducts(0, pageSize, debouncedSearchQuery);
        }}
        product={editProduct ? { ...editProduct, product_id: editProduct.id } : null}
      />
    </SidebarLayout>
  );
};

export default FarmerProducts;
