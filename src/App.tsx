import { Navigate, Route, BrowserRouter, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { ProfileListPage } from './pages/ProfileListPage';
import { ProfileDetailPage } from './pages/ProfileDetailPage';
import { MyAccountPage } from './pages/MyAccountPage';
import { SuccessStoriesPage } from './pages/SuccessStoriesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProfileListPage } from './pages/admin/AdminProfileListPage';
import { AdminProfileEditPage } from './pages/admin/AdminProfileEditPage';

function HomeRoute() {
  const { session, isAdmin, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading...</div>;
  if (!session) return <HomePage />;
  return <Navigate to={isAdmin ? '/admin' : '/profiles'} replace />;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/login" element={<LoginPage />} />

        <Route path="/profiles" element={<ProtectedRoute><ProfileListPage /></ProtectedRoute>} />
        <Route path="/profiles/:id" element={<ProtectedRoute><ProfileDetailPage /></ProtectedRoute>} />
        <Route path="/my-account" element={<ProtectedRoute><MyAccountPage /></ProtectedRoute>} />
        <Route path="/success-stories" element={<SuccessStoriesPage />} />

        <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
        <Route path="/admin/profiles" element={<AdminRoute><AdminProfileListPage /></AdminRoute>} />
        <Route path="/admin/profiles/:id" element={<AdminRoute><AdminProfileEditPage /></AdminRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
