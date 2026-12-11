import { Route, Routes } from 'react-router-dom';
import { AdminRoute } from './components/AdminRoute.tsx';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ProtectedRoute } from './components/ProtectedRoute.tsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';
import { AdminTravelFormPage } from './pages/admin/AdminTravelFormPage.tsx';
import { AdminTravelsPage } from './pages/admin/AdminTravelsPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { MyBookingsPage } from './pages/MyBookingsPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { TravelDetailPage } from './pages/TravelDetailPage.tsx';
import { TravelsPage } from './pages/TravelsPage.tsx';

export function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/travels"
            element={
              <ProtectedRoute>
                <TravelsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/travels/:id"
            element={
              <ProtectedRoute>
                <TravelDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/travels"
            element={
              <AdminRoute>
                <AdminTravelsPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/travels/new"
            element={
              <AdminRoute>
                <AdminTravelFormPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/travels/:id/edit"
            element={
              <AdminRoute>
                <AdminTravelFormPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
