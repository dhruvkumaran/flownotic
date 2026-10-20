import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

export default function RoleGuard({ allowedRoles, children }) {
  const { user, isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (!user) return <div className="min-h-screen bg-slate-900" />; // Loading state placeholder

  if (!allowedRoles.includes(user.system_role)) {
    return <Navigate to="/workspace" replace />;
  }

  return children || <Outlet />;
}
