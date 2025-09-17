import api from '../api';

class DeliveryFeesService {
  /**
   * Get all delivery fees as a list
   */
  async getDeliveryFees() {
    try {
      const response = await api.get('/delivery-fees');
      return response.data;
    } catch (error) {
      console.error('Error fetching delivery fees:', error);
      throw error;
    }
  }

  /**
   * Get delivery fees as a matrix with districts
   */
  async getDeliveryFeesMatrix() {
    try {
      const response = await api.get('/delivery-fees/matrix');
      return response.data;
    } catch (error) {
      console.error('Error fetching delivery fees matrix:', error);
      throw error;
    }
  }

  /**
   * Update a specific delivery fee by ID
   */
  async updateDeliveryFee(id, fee) {
    try {
      const response = await api.put(`/delivery-fees/${id}`, { fee });
      return response.data;
    } catch (error) {
      console.error('Error updating delivery fee:', error);
      throw error;
    }
  }

  /**
   * Update delivery fee by district IDs
   */
  async updateDeliveryFeeByDistricts(districtFromId, districtToId, fee) {
    try {
      const response = await api.put('/delivery-fees/by-districts', {
        district_from_id: districtFromId,
        district_to_id: districtToId,
        fee: fee
      });
      return response.data;
    } catch (error) {
      console.error('Error updating delivery fee by districts:', error);
      throw error;
    }
  }

  /**
   * Bulk update multiple delivery fees
   */
  async bulkUpdateDeliveryFees(updates) {
    try {
      const response = await api.put('/delivery-fees/bulk', { updates });
      return response.data;
    } catch (error) {
      console.error('Error bulk updating delivery fees:', error);
      throw error;
    }
  }

  /**
   * Get all districts
   */
  async getDistricts() {
    try {
      const response = await api.get('/districts');
      return response.data;
    } catch (error) {
      console.error('Error fetching districts:', error);
      throw error;
    }
  }

  /**
   * Get delivery fee between two specific districts
   */
  async getDeliveryFeeBetweenDistricts(fromDistrictId, toDistrictId) {
    try {
      const matrix = await this.getDeliveryFeesMatrix();
      if (matrix.success && matrix.data.matrix[fromDistrictId] && matrix.data.matrix[fromDistrictId][toDistrictId] !== undefined) {
        return matrix.data.matrix[fromDistrictId][toDistrictId];
      }
      return null;
    } catch (error) {
      console.error('Error getting delivery fee between districts:', error);
      throw error;
    }
  }

  /**
   * Format delivery fee for display
   */
  formatFee(fee) {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(fee);
  }

  /**
   * Validate delivery fee input
   */
  validateFee(fee) {
    const numericFee = parseFloat(fee);
    
    if (isNaN(numericFee)) {
      return { valid: false, message: 'Fee must be a valid number' };
    }
    
    if (numericFee < 0) {
      return { valid: false, message: 'Fee cannot be negative' };
    }
    
    if (numericFee > 10000) {
      return { valid: false, message: 'Fee seems too high (max: Rs. 10,000)' };
    }
    
    return { valid: true, value: numericFee };
  }

  /**
   * Generate delivery fees updates for bulk operations
   */
  generateBulkUpdates(matrix, districts) {
    const updates = [];
    
    districts.forEach(fromDistrict => {
      districts.forEach(toDistrict => {
        if (fromDistrict.id !== toDistrict.id) {
          const fee = matrix[fromDistrict.id] && matrix[fromDistrict.id][toDistrict.id];
          if (fee !== undefined && fee !== null) {
            updates.push({
              district_from_id: fromDistrict.id,
              district_to_id: toDistrict.id,
              fee: parseFloat(fee)
            });
          }
        }
      });
    });
    
    return updates;
  }

  /**
   * Calculate average delivery fee
   */
  calculateAverageFee(matrix) {
    let total = 0;
    let count = 0;
    
    Object.keys(matrix).forEach(fromId => {
      Object.keys(matrix[fromId]).forEach(toId => {
        if (fromId !== toId) {
          total += parseFloat(matrix[fromId][toId]);
          count++;
        }
      });
    });
    
    return count > 0 ? total / count : 0;
  }

  /**
   * Find districts with highest/lowest delivery fees
   */
  analyzeDistrictFees(matrix, districts) {
    const districtStats = {};
    
    districts.forEach(district => {
      const id = district.id;
      let totalOutgoing = 0;
      let totalIncoming = 0;
      let countOutgoing = 0;
      let countIncoming = 0;
      
      // Outgoing fees (from this district)
      if (matrix[id]) {
        Object.keys(matrix[id]).forEach(toId => {
          if (id !== parseInt(toId)) {
            totalOutgoing += parseFloat(matrix[id][toId]);
            countOutgoing++;
          }
        });
      }
      
      // Incoming fees (to this district)
      Object.keys(matrix).forEach(fromId => {
        if (matrix[fromId] && matrix[fromId][id] !== undefined && fromId !== id.toString()) {
          totalIncoming += parseFloat(matrix[fromId][id]);
          countIncoming++;
        }
      });
      
      districtStats[id] = {
        name: district.name,
        averageOutgoing: countOutgoing > 0 ? totalOutgoing / countOutgoing : 0,
        averageIncoming: countIncoming > 0 ? totalIncoming / countIncoming : 0,
        totalRoutes: countOutgoing + countIncoming
      };
    });
    
    return districtStats;
  }
}

export default new DeliveryFeesService();