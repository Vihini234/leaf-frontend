import React, { useState, useEffect } from 'react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Save, RefreshCw, Search } from 'lucide-react';
import { deliveryFeesService } from '@/lib/services';
import { useCurrency } from '@/lib/currency';

export default function DeliveryFeesPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [districts, setDistricts] = useState([]);
  const [matrix, setMatrix] = useState({});
  const [originalMatrix, setOriginalMatrix] = useState({});
  const [editingCell, setEditingCell] = useState(null);
  const [tempValue, setTempValue] = useState('');
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  const { formatPrice } = useCurrency();

  // Load data on component mount
  useEffect(() => {
    loadDeliveryFeesMatrix();
  }, []);

  const loadDeliveryFeesMatrix = async () => {
    try {
      setLoading(true);
      const response = await deliveryFeesService.getDeliveryFeesMatrix();

      if (response.success) {
        setDistricts(response.data.districts);
        setMatrix(response.data.matrix);
        setOriginalMatrix(JSON.parse(JSON.stringify(response.data.matrix)));
        setHasChanges(false);
      } else {
        throw new Error(response.message || 'Failed to load delivery fees');
      }
    } catch (error) {
      console.error('Error loading delivery fees:', error);
      toast.error('Failed to load delivery fees data');
    } finally {
      setLoading(false);
    }
  };

  // Filter districts based on search
  const filteredFromDistricts = districts.filter((district) =>
    district.name.toLowerCase().includes(searchFrom.toLowerCase())
  );

  const filteredToDistricts = districts.filter((district) =>
    district.name.toLowerCase().includes(searchTo.toLowerCase())
  );

  // Update a single cell immediately
  const updateCell = async (fromId, toId, value) => {
    const validation = deliveryFeesService.validateFee(value);

    if (!validation.valid) {
      toast.error(validation.message);
      return false;
    }

    // Check if value actually changed
    const currentValue = matrix[fromId] && matrix[fromId][toId];
    if (currentValue === validation.value) {
      return true; // No change needed
    }

    try {
      // Save individual cell to backend immediately
      const response = await deliveryFeesService.updateDeliveryFeeByDistricts(
        fromId,
        toId,
        validation.value
      );

      if (response.success) {
        // Update local state only after successful backend update
        const newMatrix = { ...matrix };
        if (!newMatrix[fromId]) {
          newMatrix[fromId] = {};
        }
        newMatrix[fromId][toId] = validation.value;

        setMatrix(newMatrix);
        setOriginalMatrix(JSON.parse(JSON.stringify(newMatrix))); // Update original to reflect saved state
        setHasChanges(false); // No pending changes since we just saved

        toast.success('Delivery fee updated successfully');
        return true;
      } else {
        throw new Error(response.message || 'Failed to update delivery fee');
      }
    } catch (error) {
      console.error('Error updating delivery fee:', error);
      toast.error('Failed to update delivery fee');
      return false;
    }
  };

  // Handle cell editing
  const startEditing = (fromId, toId, currentValue) => {
    setEditingCell({ fromId, toId });
    setTempValue(currentValue?.toString() || '');
  };

  const finishEditing = async () => {
    if (editingCell) {
      const { fromId, toId } = editingCell;
      const success = await updateCell(fromId, toId, tempValue);
      if (success) {
        setEditingCell(null);
        setTempValue('');
      }
    }
  };

  const cancelEditing = () => {
    setEditingCell(null);
    setTempValue('');
  };

  // Save all pending changes (for bulk operations)
  const savePendingChanges = async () => {
    try {
      setSaving(true);
      const updates = deliveryFeesService.generateBulkUpdates(matrix, districts);

      if (updates.length === 0) {
        toast.info('No changes to save');
        return;
      }

      const response = await deliveryFeesService.bulkUpdateDeliveryFees(updates);

      if (response.success) {
        toast.success(`Successfully saved ${updates.length} delivery fees`);
        setOriginalMatrix(JSON.parse(JSON.stringify(matrix)));
        setHasChanges(false);
      } else {
        throw new Error(response.message || 'Failed to save changes');
      }
    } catch (error) {
      console.error('Error saving changes:', error);
      toast.error('Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  // Discard changes
  const discardChanges = () => {
    setMatrix(JSON.parse(JSON.stringify(originalMatrix)));
    setHasChanges(false);
    setEditingCell(null);
    setTempValue('');
    toast.info('Changes discarded');
  };

  // Header actions
  const headerActions = (
    <>
      {hasChanges && (
        <>
          <Button variant="outline" size="sm" onClick={discardChanges}>
            Discard
          </Button>
          <Button size="sm" onClick={savePendingChanges} disabled={saving}>
            <Save className={`h-4 w-4 mr-2 ${saving ? 'animate-spin' : ''}`} />
            Save Changes
          </Button>
        </>
      )}
    </>
  );

  if (loading) {
    return (
      <SidebarLayout
        role="admin"
        title="Delivery Fees"
        subtitle="Manage district-to-district delivery charges"
      >
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin" />
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout
      role="admin"
      title="Delivery Fees"
      subtitle="Manage district-to-district delivery charges"
      actions={headerActions}
    >
      <div className="space-y-6">
        {/* Delivery Fees Matrix */}
        <Card className="p-6">
          {/* Filters */}
          <div className="grid gap-4 md:grid-cols-2 mb-0">
            <div>
              <label className="text-sm font-medium mb-2 block" htmlFor="search-from">
                Filter Origin Districts
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search-from"
                  placeholder="Search origin districts..."
                  value={searchFrom}
                  onChange={(e) => setSearchFrom(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block" htmlFor="search-to">
                Filter Destination Districts
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search-to"
                  placeholder="Search destination districts..."
                  value={searchTo}
                  onChange={(e) => setSearchTo(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-auto max-h-[600px] border rounded-lg">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border p-1 bg-muted text-left text-xs min-w-[120px] sticky top-0 left-0 z-30">
                      From \ To
                    </th>
                    {filteredToDistricts.map((district) => (
                      <th
                        key={district.id}
                        className="border p-2 bg-muted text-center font-medium min-w-[100px] text-xs sticky top-0 z-20"
                        title={district.name}
                      >
                        {district.name.length > 8
                          ? district.name.substring(0, 8) + '...'
                          : district.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredFromDistricts.map((fromDistrict) => (
                    <tr key={fromDistrict.id}>
                      <td className="border p-1 bg-background text-xs sticky left-0 z-20">
                        {fromDistrict.name.length > 8
                          ? fromDistrict.name.substring(0, 8) + '...'
                          : fromDistrict.name}
                      </td>
                      {filteredToDistricts.map((toDistrict) => {
                        const fee = matrix[fromDistrict.id]?.[toDistrict.id];
                        const isEditing =
                          editingCell?.fromId === fromDistrict.id &&
                          editingCell?.toId === toDistrict.id;

                        return (
                          <td
                            key={toDistrict.id}
                            className="border p-1 text-center cursor-pointer hover:bg-gray-50"
                            onClick={() =>
                              startEditing(fromDistrict.id, toDistrict.id, fee)
                            }
                          >
                            {isEditing ? (
                              <Input
                                type="number"
                                step="0.01"
                                value={tempValue}
                                onChange={(e) => setTempValue(e.target.value)}
                                onBlur={finishEditing}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') finishEditing();
                                  if (e.key === 'Escape') cancelEditing();
                                }}
                                className="w-full h-8 text-center border-blue-500 text-xs"
                                autoFocus
                              />
                            ) : (
                              <span className="text-xs">{fee ? formatPrice(fee) : 'Not Set'}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>
    </SidebarLayout>
  );
}
