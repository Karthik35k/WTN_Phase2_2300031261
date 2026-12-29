import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import CustomerRegisterPage from './pages/CustomerRegisterPage';
import AgentRegisterPage from './pages/AgentRegisterPage';
import LoginPage from './pages/LoginPage';
import PropertySearchPage from './pages/PropertySearchPage';
import BuyPropertiesPage from './pages/BuyPropertiesPage';
import RentPropertiesPage from './pages/RentPropertiesPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import AddPropertyPage from './pages/AddPropertyPage';
import EditPropertyPage from './pages/EditPropertyPage';
import CustomerDashboardPage from './pages/CustomerDashboardPage';
import AgentDashboardPage from './pages/AgentDashboardPage';
import MyPropertyListingsPage from './pages/MyPropertyListingsPage';
import PropertyEnquiriesPage from './pages/PropertyEnquiriesPage';
import SiteVisitSchedulingPage from './pages/SiteVisitSchedulingPage';
import MyScheduledVisitsPage from './pages/MyScheduledVisitsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import UserManagementPage from './pages/UserManagementPage';
import PropertyManagementPage from './pages/PropertyManagementPage';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<HomePage />} />
          <Route path="/register/customer" element={<CustomerRegisterPage />} />
          <Route path="/register/agent" element={<AgentRegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/properties" element={<PropertySearchPage />} />
          <Route path="/buy" element={<BuyPropertiesPage />} />
          <Route path="/rent" element={<RentPropertiesPage />} />
          <Route path="/properties/:id" element={<PropertyDetailsPage />} />

          {/* Authenticated Common Pages */}
          <Route
            path="/enquiries"
            element={
              <ProtectedRoute>
                <PropertyEnquiriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/visits/schedule/:propertyId"
            element={
              <ProtectedRoute>
                <SiteVisitSchedulingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/visits"
            element={
              <ProtectedRoute>
                <MyScheduledVisitsPage />
              </ProtectedRoute>
            }
          />

          {/* Customer Dashboard */}
          <Route
            path="/dashboard/customer"
            element={
              <ProtectedRoute roles={['customer', 'admin']}>
                <CustomerDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Agent Pages */}
          <Route
            path="/dashboard/agent"
            element={
              <ProtectedRoute roles={['agent', 'admin']}>
                <AgentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agent/listings"
            element={
              <ProtectedRoute roles={['agent', 'admin']}>
                <MyPropertyListingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agent/properties/new"
            element={
              <ProtectedRoute roles={['agent', 'admin']}>
                <AddPropertyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agent/properties/edit/:id"
            element={
              <ProtectedRoute roles={['agent', 'admin']}>
                <EditPropertyPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Pages */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={['admin']}>
                <UserManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/properties"
            element={
              <ProtectedRoute roles={['admin']}>
                <PropertyManagementPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
