import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LoadingOverlay } from '../components/loading/InspectraLoader';

/**
 * ProtectedRoute — redirects unauthenticated users to /login.
 * Shows the branded Inspectra LoadingOverlay while verifying session.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isInitialized } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) {
    return <LoadingOverlay label="Initializing Inspectra" sublabel="Verifying active session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
