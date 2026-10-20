import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import api from '../api/axios';

export default function AuthGuard({ requiredRole }) {
  const { user, isAuthenticated, setAuthData, isOnboarded } = useAuthStore();
  const location = useLocation();
  const [loading, setLoading] = React.useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      
      try {
        const res = await api.get('/api/auth/me');
        // The API returns the user object, which should now include workspaces and is_onboarded
        setAuthData(res.data, res.data.workspaces || []);
      } catch (err) {
        console.error('Failed to fetch user in AuthGuard:', err);
      } finally {
        setLoading(false);
      }
    };

    if (!user) {
      checkAuth();
    } else {
      setLoading(false);
    }
  }, [user, setAuthData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617]">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated && !localStorage.getItem('token')) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (user && !isOnboarded && location.pathname !== '/onboarding' && user.system_role === 'standard') {
    return <Navigate to="/onboarding" replace />;
  }

  // RBAC Check
  if (requiredRole && user?.system_role !== requiredRole) {
    // If it's a superadmin page and they are not superadmin, bounce them
    return <Navigate to="/workspace" replace />;
  }

  // If superadmin lands on workspace, redirect to admin dashboard
  if (user?.system_role === 'superadmin' && location.pathname === '/workspace') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
}
