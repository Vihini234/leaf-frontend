import api from '../api';

/**
 * Product Service
 * Handles all product-related API calls including filtering, pagination, and catalog management
 */
class ProductService {
  /**
   * Get all products with optional filtering and pagination
   * @param {Object} params - Query parameters
   * @param {number} params.page - Page number for pagination
   * @param {number} params.limit - Number of items per page
   * @param {number} params.category_id - Filter by category ID
   * @param {number} params.min_price - Minimum price filter
   * @param {number} params.max_price - Maximum price filter
   * @param {string} params.name - Search by product name
   * @returns {Promise} API response with products data
   */
  async getProducts(params = {}) {
    try {
      const response = await api.get('/products', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get products with pagination
   * @param {number} page - Page number (default: 1)
   * @param {number} limit - Items per page (default: 10)
   * @returns {Promise} API response with paginated products
   */
  async getProductsPaginated(page = 1, limit = 10) {
    return this.getProducts({ page, limit });
  }

  /**
   * Filter products by category
   * @param {number} categoryId - Category ID to filter by
   * @param {Object} additionalParams - Additional query parameters
   * @returns {Promise} API response with filtered products
   */
  async getProductsByCategory(categoryId, additionalParams = {}) {
    return this.getProducts({ category_id: categoryId, ...additionalParams });
  }

  /**
   * Filter products by price range
   * @param {number} minPrice - Minimum price
   * @param {number} maxPrice - Maximum price
   * @param {Object} additionalParams - Additional query parameters
   * @returns {Promise} API response with filtered products
   */
  async getProductsByPriceRange(minPrice, maxPrice, additionalParams = {}) {
    return this.getProducts({ 
      min_price: minPrice, 
      max_price: maxPrice, 
      ...additionalParams 
    });
  }

  /**
   * Search products by name
   * @param {string} searchTerm - Product name to search for
   * @param {Object} additionalParams - Additional query parameters
   * @returns {Promise} API response with search results
   */
  async searchProducts(searchTerm, additionalParams = {}) {
    return this.getProducts({ name: searchTerm, ...additionalParams });
  }

  /**
   * Get all product categories
   * @returns {Promise} API response with categories data
   */
  async getCategories() {
    try {
      const response = await api.get('/products/categories');
      const data = response.data && Array.isArray(response.data.data) ? response.data.data : [];
      return data; // Return nested tree as-is
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get all product brands
   * @returns {Promise} API response with brands data
   */
  async getBrands() {
    try {
      const response = await api.get('/products/brands');
      return response.data;
    } catch (error) {
      console.error('Error fetching brands:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get a single product by ID
   * @param {number|string} productId - Product ID
   * @returns {Promise} API response with product data
   */
  async getProductById(productId) {
    try {
      const response = await api.get(`/products/${productId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching product:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Advanced search with multiple filters
   * @param {Object} filters - Search filters object
   * @param {string} filters.name - Product name search
   * @param {number} filters.category_id - Category filter
   * @param {number} filters.min_price - Minimum price
   * @param {number} filters.max_price - Maximum price
   * @param {number} filters.page - Page number
   * @param {number} filters.limit - Items per page
   * @param {string} filters.sort_by - Sort field
   * @param {string} filters.sort_order - Sort order (asc/desc)
   * @returns {Promise} API response with filtered products
   */
  async searchProductsAdvanced(filters) {
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== undefined && value !== null && value !== '')
    );
    return this.getProducts(cleanFilters);
  }

  // Admin-specific methods
  /**
   * Get all products for admin (Admin only) - GET /api/admin/products
   * @param {Object} filters - Query parameters for filtering
   * @returns {Promise} API response with products data
   */
  async getAllProductsAdmin(filters = {}) {
    try {
      const response = await api.get('/admin/products', { params: filters });
      return response.data;
    } catch (error) {
      console.error('Error fetching admin products:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Create new product (Admin only) - POST /api/admin/products
   * @param {Object} productData - Product data
   * @returns {Promise} API response with created product
   */
  async createProduct(productData) {
    try {
      const response = await api.post('/admin/products', productData);
      return response.data;
    } catch (error) {
      console.error('Error creating product:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Update product (Admin only) - PUT /api/admin/products/{id}
   * @param {number} productId - Product ID
   * @param {Object} productData - Updated product data
   * @returns {Promise} API response with updated product
   */
  async updateProduct(productId, productData) {
    try {
      const response = await api.put(`/admin/products/${productId}`, productData);
      return response.data;
    } catch (error) {
      console.error('Error updating product:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Delete product (Admin only) - DELETE /api/admin/products/{id}
   * @param {number} productId - Product ID
   * @returns {Promise} API response
   */
  async deleteProduct(productId) {
    try {
      const response = await api.delete(`/admin/products/${productId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting product:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Approve product (Admin only) - PUT /api/admin/products/{id}/approve
   * @param {number} productId - Product ID
   * @returns {Promise} API response
   */
  async approveProduct(productId) {
    try {
      const response = await api.put(`/admin/products/${productId}/approve`);
      return response.data;
    } catch (error) {
      console.error('Error approving product:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Reject product (Admin only) - PUT /api/admin/products/{id}/reject
   * @param {number} productId - Product ID
   * @param {string} reason - Rejection reason
   * @returns {Promise} API response
   */
  async rejectProduct(productId, reason) {
    try {
      const response = await api.put(`/admin/products/${productId}/reject`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error rejecting product:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Update product stock (Admin only) - PUT /api/admin/products/{id}/stock
   * @param {number} productId - Product ID
   * @param {number} quantity - New stock quantity
   * @returns {Promise} API response
   */
  async updateStock(productId, quantity) {
    try {
      const response = await api.put(`/admin/products/${productId}/stock`, { quantity });
      return response.data;
    } catch (error) {
      console.error('Error updating stock:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get product statistics (Admin only) - GET /api/admin/products/stats
   * @returns {Promise} API response with product statistics
   */
  async getProductStats() {
    try {
      const response = await api.get('/admin/products/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching product stats:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get products by category for admin (Admin only) - GET /api/admin/products?category={category}
   * @param {string} category - Category name
   * @returns {Promise} API response with filtered products
   */
  async getProductsByCategoryAdmin(category) {
    try {
      const response = await api.get('/admin/products', { params: { category } });
      return response.data;
    } catch (error) {
      console.error('Error fetching products by category:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors consistently
   * @param {Error} error - Error object from axios
   * @returns {Error} Formatted error object
   */
  handleError(error) {
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || 'An error occurred while processing your request';
      return new Error(message);
    } else if (error.request) {
      // Request was made but no response received
      return new Error('Unable to connect to the server. Please check your internet connection.');
    } else {
      // Something else happened
      return new Error('An unexpected error occurred');
    }
  }
}

// Export singleton instance
const productService = new ProductService();
export default productService;
