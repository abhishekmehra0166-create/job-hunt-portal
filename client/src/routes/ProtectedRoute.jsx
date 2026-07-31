import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';

/**
 * Guards nested routes behind authentication, and optionally a specific
 * set of roles. Usage:
 *   <Route element={<ProtectedRoute roles={[ROLES.RECRUITER]} />}>
 *     <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
 *   </Route>
 */
const ProtectedRoute = ({ roles }) => {
  const { user, isAuthenticated, status } = useAppSelector((state) => state.auth);
  const location = useLocation();

  // Still resolving the initial "who am I" check on app load
  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
