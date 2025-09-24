import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ProductCard } from '@/components/ProductCard';
import { farmerService } from '@/lib/services/farmerService';
import { productService } from '@/lib/services';
import { StarRating } from '@/components/ui/star-rating';
import TopNavLayout from '@/components/layouts/TopNavLayout';
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Store, 
  Package, 
  Search,
  Filter,
  Grid,
  List,
  ArrowLeft,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

export function FarmerStorePage() {
  const { farmerId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [farmer, setFarmer] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  // Filters
  const [filters, setFilters] = useState({
    name: searchParams.get('search') || '',
    category_id: searchParams.get('category') || 'all',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    page: parseInt(searchParams.get('page')) || 1,
    limit: 16
  });

  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const result = await productService.getCategories();
        setCategories(result);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    loadCategories();
  }, []);

  // Load farmer store data
  useEffect(() => {
    const loadFarmerStore = async () => {
      if (!farmerId) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Convert 'all' to empty string for API call
        const apiFilters = {
          ...filters,
          category_id: filters.category_id === 'all' ? '' : filters.category_id
        };
        
        console.log('Loading farmer store for farmer ID:', farmerId, 'with filters:', apiFilters);
        const result = await farmerService.getFarmerStore(farmerId, apiFilters);
        console.log('Farmer store API response:', result);
        
        if (result.success) {
          setFarmer(result.data.farmer);
          setProducts(result.data.products || []);
          setTotalPages(result.data.pagination?.total_pages || 1);
          setTotalProducts(result.data.pagination?.total_items || 0);
          setCurrentPage(result.data.pagination?.current_page || 1);
        } else {
          console.error('API returned error:', result.message);
          setError(result.message);
        }
      } catch (err) {
        console.error('Failed to load farmer store:', err);
        setError('Failed to load farmer store');
      } finally {
        setLoading(false);
      }
    };

    loadFarmerStore();
  }, [farmerId, filters]);

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    
    if (filters.name) params.set('search', filters.name);
    if (filters.category_id && filters.category_id !== 'all') params.set('category', filters.category_id);
    if (filters.min_price) params.set('min_price', filters.min_price);
    if (filters.max_price) params.set('max_price', filters.max_price);
    if (filters.page > 1) params.set('page', filters.page.toString());

    setSearchParams(params);
  }, [filters, setSearchParams]);

  const handleFilterChange = (key, value) => {
    // Convert 'all' back to empty string for category filter
    const filterValue = (key === 'category_id' && value === 'all') ? '' : value;
    setFilters(prev => ({
      ...prev,
      [key]: filterValue,
      page: 1 // Reset to first page when filter changes
    }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFilters = () => {
    setFilters({
      name: '',
      category_id: 'all',
      min_price: '',
      max_price: '',
      page: 1,
      limit: 16
    });
  };

  if (loading) {
    return (
      <TopNavLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-48 bg-gray-200 rounded-lg"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-80 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </TopNavLayout>
    );
  }

  if (error) {
    return (
      <TopNavLayout>
        <div className="container mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-gray-500 mb-4">{error}</p>
              <Button onClick={() => navigate('/search')} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('backToSearch')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </TopNavLayout>
    );
  }

  return (
    <TopNavLayout>
      <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <div className="mb-6">
        <Button 
          onClick={() => navigate(-1)} 
          variant="outline" 
          size="sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t('back')}
        </Button>
      </div>

      {/* Farmer Store Header */}
      {farmer && (
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-green-600" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-2xl flex items-center gap-2 mb-2">
                  <Store className="w-6 h-6" />
                  {farmer.name}&apos;s Store
                </CardTitle>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                  {farmer.address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{farmer.address}</span>
                    </div>
                  )}
                  {farmer.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      <span>{farmer.phone}</span>
                    </div>
                  )}
                  {farmer.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      <span>{farmer.email}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    <span>{totalProducts} {t('products')}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      )}

      {/* Filters and Search */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder={t('searchProducts')}
                  value={filters.name}
                  onChange={(e) => handleFilterChange('name', e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="w-full lg:w-48">
              <Select
                value={filters.category_id}
                onValueChange={(value) => handleFilterChange('category_id', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('allCategories')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allCategories')}</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Price Range */}
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder={t('minPrice')}
                value={filters.min_price}
                onChange={(e) => handleFilterChange('min_price', e.target.value)}
                className="w-24"
              />
              <Input
                type="number"
                placeholder={t('maxPrice')}
                value={filters.max_price}
                onChange={(e) => handleFilterChange('max_price', e.target.value)}
                className="w-24"
              />
            </div>

            {/* Clear Filters */}
            <Button variant="outline" onClick={clearFilters}>
              <Filter className="w-4 h-4 mr-2" />
              {t('clearFilters')}
            </Button>

            {/* View Mode Toggle */}
            <div className="flex border rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-l-none"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Products Grid */}
      {products.length > 0 ? (
        <>
          <div className={cn(
            viewMode === 'grid' 
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
              : 'space-y-4'
          )}>
            {products.map((product, index) => (
              <ProductCard
                key={`${product.id}-${index}`}
                product={product}
                className={viewMode === 'list' ? 'flex-row' : ''}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                {t('previous')}
              </Button>
              
              <div className="flex items-center gap-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                  return (
                    <Button
                      key={page}
                      variant={page === currentPage ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handlePageChange(page)}
                      className="w-10"
                    >
                      {page}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
              >
                {t('next')}
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}
        </>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t('noProductsFound')}</h3>
            <p className="text-gray-500 mb-4">
              {filters.name || filters.category_id || filters.min_price || filters.max_price
                ? t('tryAdjustingFilters')
                : t('thisFarmerHasNoProducts')
              }
            </p>
            {(filters.name || filters.category_id || filters.min_price || filters.max_price) && (
              <Button onClick={clearFilters} variant="outline">
                {t('clearFilters')}
              </Button>
            )}
          </CardContent>
        </Card>
      )}
      </div>
    </TopNavLayout>
  );
}

export default FarmerStorePage;