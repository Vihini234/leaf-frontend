import React, { useState, useEffect } from 'react';
import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
  Settings,
  Globe,
  Mail,
  Shield,
  Database,
  Bell,
  Save,
  RefreshCw,
  Server,
  Users,
  Package,
  CreditCard,
  Truck,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { settingsService } from '@/lib/services';

function SettingSection({ title, description, icon: Icon, children }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 text-muted-foreground" />
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            {description && (
              <p className="text-sm text-muted-foreground mt-1">{description}</p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {children}
      </CardContent>
    </Card>
  );
}

function SettingItem({ label, description, children }) {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-0.5">
        <Label className="text-base">{label}</Label>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="ml-4">
        {children}
      </div>
    </div>
  );
}

export default function AdminSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getAllSettings();
      if (response.success) {
        setSettings(response.data);
      } else {
        throw new Error('Failed to load settings');
      }
    } catch {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      const response = await settingsService.updateSettings(settings);
      if (response.success) {
        toast.success('Settings saved successfully');
      } else {
        throw new Error('Failed to save settings');
      }
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  useEffect(() => {
    loadSettings();
  }, []);

  if (loading) {
    return (
      <SidebarLayout role="admin" title="Settings" subtitle="Configure system settings">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout role="admin" title="Settings" subtitle="Configure system settings">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">System Settings</h2>
            <p className="text-muted-foreground">Manage your platform configuration</p>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={loadSettings} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Reload
            </Button>
            <Button onClick={saveSettings} disabled={saving}>
              {saving ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save Changes
            </Button>
          </div>
        </div>

        {/* Settings Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="delivery">Delivery</TabsTrigger>
            <TabsTrigger value="payment">Payment</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="space-y-6">
            <SettingSection
              title="Site Information"
              description="Basic information about your platform"
              icon={Globe}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="siteName">Site Name</Label>
                  <Input
                    id="siteName"
                    value={settings.general?.siteName || ''}
                    onChange={(e) => updateSetting('general', 'siteName', e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={settings.general?.contactEmail || ''}
                    onChange={(e) => updateSetting('general', 'contactEmail', e.target.value)}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="siteDescription">Site Description</Label>
                <Textarea
                  id="siteDescription"
                  value={settings.general?.siteDescription || ''}
                  onChange={(e) => updateSetting('general', 'siteDescription', e.target.value)}
                  rows={3}
                />
              </div>
              
              <Separator />
              
              <SettingItem
                label="Maintenance Mode"
                description="Enable maintenance mode to restrict access"
              >
                <Switch
                  checked={settings.general?.maintenanceMode || false}
                  onCheckedChange={(checked) => updateSetting('general', 'maintenanceMode', checked)}
                />
              </SettingItem>
              
              <SettingItem
                label="User Registration"
                description="Allow new users to register"
              >
                <Switch
                  checked={settings.general?.registrationEnabled || false}
                  onCheckedChange={(checked) => updateSetting('general', 'registrationEnabled', checked)}
                />
              </SettingItem>
            </SettingSection>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="notifications" className="space-y-6">
            <SettingSection
              title="Notification Settings"
              description="Configure system notifications and alerts"
              icon={Bell}
            >
              <SettingItem
                label="Email Notifications"
                description="Send notifications via email"
              >
                <Switch
                  checked={settings.notifications?.emailNotifications || false}
                  onCheckedChange={(checked) => updateSetting('notifications', 'emailNotifications', checked)}
                />
              </SettingItem>
              
              <SettingItem
                label="Order Notifications"
                description="Notify about new orders and status changes"
              >
                <Switch
                  checked={settings.notifications?.orderNotifications || false}
                  onCheckedChange={(checked) => updateSetting('notifications', 'orderNotifications', checked)}
                />
              </SettingItem>
              
              <SettingItem
                label="User Registration Notifications"
                description="Notify when new users register"
              >
                <Switch
                  checked={settings.notifications?.userRegistrationNotifications || false}
                  onCheckedChange={(checked) => updateSetting('notifications', 'userRegistrationNotifications', checked)}
                />
              </SettingItem>
              
              <SettingItem
                label="Low Stock Alerts"
                description="Alert when products are running low"
              >
                <Switch
                  checked={settings.notifications?.lowStockAlerts || false}
                  onCheckedChange={(checked) => updateSetting('notifications', 'lowStockAlerts', checked)}
                />
              </SettingItem>
              
              <SettingItem
                label="System Alerts"
                description="Critical system notifications"
              >
                <Switch
                  checked={settings.notifications?.systemAlerts || false}
                  onCheckedChange={(checked) => updateSetting('notifications', 'systemAlerts', checked)}
                />
              </SettingItem>
            </SettingSection>
          </TabsContent>

          {/* Delivery Settings */}
          <TabsContent value="delivery" className="space-y-6">
            <SettingSection
              title="Delivery Configuration"
              description="Configure delivery options and pricing"
              icon={Truck}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="deliveryFee">Default Delivery Fee (LKR)</Label>
                  <Input
                    id="deliveryFee"
                    type="number"
                    step="0.01"
                    value={settings.delivery?.defaultDeliveryFee || ''}
                    onChange={(e) => updateSetting('delivery', 'defaultDeliveryFee', parseFloat(e.target.value))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="freeDeliveryThreshold">Free Delivery Threshold (LKR)</Label>
                  <Input
                    id="freeDeliveryThreshold"
                    type="number"
                    step="0.01"
                    value={settings.delivery?.freeDeliveryThreshold || ''}
                    onChange={(e) => updateSetting('delivery', 'freeDeliveryThreshold', parseFloat(e.target.value))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="maxDistance">Max Delivery Distance (km)</Label>
                  <Input
                    id="maxDistance"
                    type="number"
                    value={settings.delivery?.maxDeliveryDistance || ''}
                    onChange={(e) => updateSetting('delivery', 'maxDeliveryDistance', parseInt(e.target.value))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="estimatedDays">Estimated Delivery Days</Label>
                  <Input
                    id="estimatedDays"
                    type="number"
                    value={settings.delivery?.estimatedDeliveryDays || ''}
                    onChange={(e) => updateSetting('delivery', 'estimatedDeliveryDays', parseInt(e.target.value))}
                  />
                </div>
              </div>
              
              <Separator />
              
              <SettingItem
                label="Enable Scheduled Delivery"
                description="Allow customers to schedule delivery dates"
              >
                <Switch
                  checked={settings.delivery?.enableScheduledDelivery || false}
                  onCheckedChange={(checked) => updateSetting('delivery', 'enableScheduledDelivery', checked)}
                />
              </SettingItem>
            </SettingSection>
          </TabsContent>

          {/* Payment Settings */}
          <TabsContent value="payment" className="space-y-6">
            <SettingSection
              title="Payment Configuration"
              description="Configure payment methods and pricing"
              icon={CreditCard}
            >
              <SettingItem
                label="Cash on Delivery"
                description="Enable cash on delivery payments"
              >
                <Switch
                  checked={settings.payment?.enableCashOnDelivery || false}
                  onCheckedChange={(checked) => updateSetting('payment', 'enableCashOnDelivery', checked)}
                />
              </SettingItem>
              
              <SettingItem
                label="Online Payment"
                description="Enable online payment processing"
              >
                <Switch
                  checked={settings.payment?.enableOnlinePayment || false}
                  onCheckedChange={(checked) => updateSetting('payment', 'enableOnlinePayment', checked)}
                />
              </SettingItem>
              
              <Separator />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <Select 
                    value={settings.payment?.currency || 'LKR'} 
                    onValueChange={(value) => updateSetting('payment', 'currency', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LKR">Sri Lankan Rupee (LKR)</SelectItem>
                      <SelectItem value="USD">US Dollar (USD)</SelectItem>
                      <SelectItem value="EUR">Euro (EUR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    step="0.01"
                    value={settings.payment?.taxRate || ''}
                    onChange={(e) => updateSetting('payment', 'taxRate', parseFloat(e.target.value))}
                  />
                </div>
              </div>
            </SettingSection>
          </TabsContent>

          {/* System Settings */}
          <TabsContent value="system" className="space-y-6">
            <SettingSection
              title="System Configuration"
              description="Advanced system settings and performance"
              icon={Server}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="maxFileSize">Max File Upload Size (MB)</Label>
                  <Input
                    id="maxFileSize"
                    type="number"
                    value={settings.system?.maxFileUploadSize || ''}
                    onChange={(e) => updateSetting('system', 'maxFileUploadSize', parseInt(e.target.value))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    value={settings.system?.sessionTimeout || ''}
                    onChange={(e) => updateSetting('system', 'sessionTimeout', parseInt(e.target.value))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="apiRateLimit">API Rate Limit (requests/minute)</Label>
                  <Input
                    id="apiRateLimit"
                    type="number"
                    value={settings.system?.apiRateLimit || ''}
                    onChange={(e) => updateSetting('system', 'apiRateLimit', parseInt(e.target.value))}
                    disabled={!settings.system?.enableApiRateLimit}
                  />
                </div>
                
                <div>
                  <Label htmlFor="logLevel">Log Level</Label>
                  <Select 
                    value={settings.system?.logLevel || 'info'} 
                    onValueChange={(value) => updateSetting('system', 'logLevel', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="error">Error</SelectItem>
                      <SelectItem value="warn">Warning</SelectItem>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="debug">Debug</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <Separator />
              
              <SettingItem
                label="Enable API Rate Limiting"
                description="Limit API requests to prevent abuse"
              >
                <Switch
                  checked={settings.system?.enableApiRateLimit || false}
                  onCheckedChange={(checked) => updateSetting('system', 'enableApiRateLimit', checked)}
                />
              </SettingItem>
              
              <SettingItem
                label="Enable System Logging"
                description="Log system activities for debugging"
              >
                <Switch
                  checked={settings.system?.enableLogging || false}
                  onCheckedChange={(checked) => updateSetting('system', 'enableLogging', checked)}
                />
              </SettingItem>
            </SettingSection>

            {/* System Status */}
            <SettingSection
              title="System Status"
              description="Current system health and status"
              icon={Database}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Database</span>
                  </div>
                  <span className="text-sm font-medium text-green-600">Connected</span>
                </div>
                
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>API Server</span>
                  </div>
                  <span className="text-sm font-medium text-green-600">Running</span>
                </div>
                
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-500" />
                    <span>Email Service</span>
                  </div>
                  <span className="text-sm font-medium text-yellow-600">Limited</span>
                </div>
                
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>File Storage</span>
                  </div>
                  <span className="text-sm font-medium text-green-600">Available</span>
                </div>
              </div>
            </SettingSection>
          </TabsContent>
        </Tabs>
      </div>
    </SidebarLayout>
  );
}