import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import pb from '@/lib/pocketbaseClient.js';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const isValid = pb.authStore.isValid;

  if (!isValid) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}