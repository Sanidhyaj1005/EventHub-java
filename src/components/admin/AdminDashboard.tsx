import React from 'react';
import { AdminLayout } from './dashboard/AdminLayout';

interface AdminDashboardProps {
  onLogout?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  return <AdminLayout onLogoutToHome={onLogout || (() => {})} />;
};
