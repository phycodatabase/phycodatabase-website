import React from 'react';
import { Navigate } from 'react-router-dom';
import pb from '@/lib/pocketbaseClient.js';

export default function AdminProtectedRoute({ children }) {
  const isValid = pb.authStore.isValid;
  const isAdmin = pb.authStore.model?.role === 'admin';

  if (!isValid) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}