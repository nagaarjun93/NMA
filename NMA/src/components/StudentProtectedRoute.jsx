import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const StudentProtectedRoute = () => {
  const { isStudent, token, isValidating } = useAuth();

  // While the token is being validated against the backend, render nothing.
  if (isValidating) return null;

  return (isStudent && !!token) ? <Outlet /> : <Navigate to="/student/login" replace />;
};

export default StudentProtectedRoute;
