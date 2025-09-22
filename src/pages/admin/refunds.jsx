import { SidebarLayout } from '@/components/layouts/SidebarLayout';
import { AdminRefundManagement } from '@/components/admin/AdminRefundManagement';

export default function AdminRefundsPage() {
  return (
    <SidebarLayout
      role="admin"
      title="Refund Management"
      subtitle="Track and manage order refunds and cancellation fees"
    >
      <AdminRefundManagement />
    </SidebarLayout>
  );
}