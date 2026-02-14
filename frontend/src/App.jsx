import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Shell } from './components/layout/Shell';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Resources } from './pages/Resources';
import { ResourceDetail } from './pages/ResourceDetail';
import { MyBookings } from './pages/MyBookings';
import './index.css';

import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminResources } from './pages/admin/AdminResources';
import { AdminBookings } from './pages/admin/AdminBookings';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected User routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Shell>
                  <Dashboard />
                </Shell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/resources"
            element={
              <ProtectedRoute>
                <Shell>
                  <Resources />
                </Shell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/resources/:id"
            element={
              <ProtectedRoute>
                <Shell>
                  <ResourceDetail />
                </Shell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <Shell>
                  <MyBookings />
                </Shell>
              </ProtectedRoute>
            }
          />

          {/* Protected Admin routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <Shell>
                  <AdminDashboard />
                </Shell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/resources"
            element={
              <ProtectedRoute adminOnly>
                <Shell>
                  <AdminResources />
                </Shell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute adminOnly>
                <Shell>
                  <AdminBookings />
                </Shell>
              </ProtectedRoute>
            }
          />

          {/* Redirect to login by default */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
