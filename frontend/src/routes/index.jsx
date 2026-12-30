import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../layouts/AppLayout';
import AuthLayout from '../layouts/AuthLayout';
import { PageLoader } from '../components/loading/InspectraLoader';

// Lazy-loaded pages for code splitting
const Login      = lazy(() => import('../pages/Login'));
const Signup     = lazy(() => import('../pages/Signup'));
const Dashboard  = lazy(() => import('../pages/Dashboard'));
const Projects   = lazy(() => import('../pages/Projects'));
const Project    = lazy(() => import('../pages/Project'));
const Workspace  = lazy(() => import('../pages/Workspace'));
const History    = lazy(() => import('../pages/History'));
const Settings   = lazy(() => import('../pages/Settings'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader label="Loading view..." />}>
      <Routes>
        {/* Public — auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login"  element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>

        {/* Protected — app routes */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="/dashboard"               element={<Dashboard />} />
          <Route path="/projects"                element={<Projects />} />
          <Route path="/project/:id"             element={<Project />} />
          <Route path="/workspace/:workspaceId"  element={<Workspace />} />
          <Route path="/history"                 element={<History />} />
          <Route path="/settings"                element={<Settings />} />
        </Route>

        {/* Root redirect */}
        <Route path="/"   element={<Navigate to="/dashboard" replace />} />
        <Route path="*"   element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
