import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useAuthStore } from './store/useAuthStore.js';
import { ProtectedRoute } from './components/auth/ProtectedRoute.jsx';
import { Navbar } from './components/layout/Navbar.jsx';
import PageTransition from './components/layout/PageTransition.jsx';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';

import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/auth/ResetPasswordPage.jsx';

import LandingPage from './pages/LandingPage.jsx';
import GeneratorPage from './pages/GeneratorPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import CampaignsPage from './pages/CampaignsPage.jsx';
import CampaignBuilderPage from './pages/CampaignBuilderPage.jsx';
import CampaignDetailsPage from './pages/CampaignDetailsPage.jsx';

// ─── Query Client ──────────────────────────────────────────────────────────────
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 * 5, retry: 1 } },
});

// ─── Animated Routes ───────────────────────────────────────────────────────────
function AnimatedRoutes() {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public Landing Page */}
          <Route 
            path="/" 
            element={
              isAuthenticated ? <Navigate to="/generate" replace /> : (
                <PageTransition>
                  <LandingPage />
                </PageTransition>
              )
            } 
          />

          {/* Public Auth routes */}
          <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
          <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
          <Route path="/forgot-password" element={<PageTransition><ForgotPasswordPage /></PageTransition>} />
          <Route path="/reset-password/:token" element={<PageTransition><ResetPasswordPage /></PageTransition>} />

          {/* Protected Routes */}
          <Route
            path="/generate"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <GeneratorPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <DashboardPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <SettingsPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/outreach"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <CampaignsPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          <Route
            path="/outreach/new"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <CampaignBuilderPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />

          <Route
            path="/outreach/:id"
            element={
              <ProtectedRoute>
                <PageTransition>
                  <CampaignDetailsPage />
                </PageTransition>
              </ProtectedRoute>
            }
          />
          {/* Catch all to root */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}

// ─── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const rehydrate = useAuthStore((state) => state.rehydrate);

  useEffect(() => {
    rehydrate();
  }, [rehydrate]);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Router>
          <AnimatedRoutes />
        </Router>

        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1E293B',
              color: '#F8FAFC',
              border: '1px solid #334155',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#10B981', secondary: '#F8FAFC' } },
            error: { iconTheme: { primary: '#EF4444', secondary: '#F8FAFC' } },
          }}
        />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
