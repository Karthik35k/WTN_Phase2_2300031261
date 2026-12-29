import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner fullPage label="Checking session..." />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="card p-10">
          <h2 className="text-2xl font-bold text-navy-900">Access Restricted</h2>
          <p className="mt-2 text-sm text-slate-600">
            This page requires one of the following roles: <span className="font-semibold">{roles.join(', ')}</span>.
            You are signed in as <span className="font-semibold">{user.role}</span>.
          </p>
          <a href="/" className="btn-navy mt-6">
            Return Home
          </a>
        </div>
      </div>
    );
  }

  return children;
}
