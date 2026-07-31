import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminProtectedRoute = () => {
  const { isAdmin, token, isValidating } = useAuth();

  // While the token is being validated against the backend, render nothing.
  // This prevents a stale admin session from briefly showing the dashboard.
  if (isValidating) return null;

  return (isAdmin && !!token) ? <Outlet /> : <Navigate to="/admin/login" replace />;
};

export default AdminProtectedRoute;
