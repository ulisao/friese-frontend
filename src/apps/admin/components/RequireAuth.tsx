// src/apps/admin/components/RequireAuth.tsx
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '../../../stores/adminAuth';
import AdminLayout from './AdminLayout';

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session } = useAdminAuth();
  if (!session) return <Navigate to="/app/login" replace />;
  return <AdminLayout>{children}</AdminLayout>;
}