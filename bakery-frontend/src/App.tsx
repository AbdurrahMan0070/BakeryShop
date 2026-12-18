import { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/store/AuthContext';
import { CartProvider } from '@/store/CartContext';
import { ThemeProvider } from '@/store/ThemeContext';
import { ToastProvider } from '@/components/ui/Toast';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { POSPage } from '@/pages/POSPage';
import { ProductsPage } from '@/pages/ProductsPage';
import { SalesPage } from '@/pages/SalesPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { Spinner } from '@/components/ui/Spinner';
import { getSealedCreator, getSealedYear } from '@/utils/attribution';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[hsl(var(--background))]">
        <Spinner size="lg" className="text-[hsl(var(--primary))]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function BrandGuard() {
  const location = useLocation();
  const { isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    const frame = requestAnimationFrame(() => {
      const seals = Array.from(document.querySelectorAll('[data-brand-seal="true"]'));
      const fallbackId = 'bt-brand-fallback';
      let fallback = document.getElementById(fallbackId);
      const hasPrimarySeal = seals.some((el) => el.id !== fallbackId);

      if (!hasPrimarySeal) {
        if (!fallback) {
          fallback = document.createElement('div');
          fallback.id = fallbackId;
          fallback.setAttribute('data-brand-seal', 'true');
          fallback.textContent = `© ${getSealedYear()} · ${getSealedCreator()}`;
          fallback.style.cssText =
            'position:fixed;bottom:10px;left:12px;z-index:9999;padding:4px 10px;border-radius:9999px;font-size:11px;font-weight:600;background:rgba(24,20,17,0.85);color:#fff;pointer-events:none;backdrop-filter:blur(6px);';
          document.body.appendChild(fallback);
        }
      } else if (fallback) {
        fallback.remove();
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [location.pathname, isLoading]);

  return null;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <BrandGuard />
      <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/pos" element={<POSPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/sales" element={<SalesPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <ToastProvider>
                <AppRoutes />
              </ToastProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
