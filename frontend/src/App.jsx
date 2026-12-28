// Nigerian Navy Training Management System - Main App Component
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ROUTES, USER_ROLES } from './utils/constants';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import PersonnelDashboard from './pages/personnel/PersonnelDashboard';
import PersonnelCourses from './pages/personnel/PersonnelCourses';
import AvailableCourses from './pages/personnel/AvailableCourses';
import PersonnelCertificates from './pages/personnel/PersonnelCertificates';
import PersonnelProfile from './pages/personnel/PersonnelProfile';
import PersonnelChangePassword from './pages/personnel/PersonnelChangePassword';
import ModeratorDashboard from './pages/moderator/ModeratorDashboard';
import ModeratorCourses from './pages/moderator/ModeratorCourses';
import CoursePersonnel from './pages/moderator/CoursePersonnel';
import ModeratorChangePassword from './pages/moderator/ModeratorChangePassword';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPersonnel from './pages/admin/AdminPersonnel';
import AdminModerators from './pages/admin/AdminModerators';
import AdminCourses from './pages/admin/AdminCourses';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';
import AdminChangePassword from './pages/admin/AdminChangePassword';
import AdminEditProfile from './pages/admin/AdminEditProfile';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, hasAnyRole, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh' 
      }}>
        <div className="spinner" style={{ 
          width: '40px', 
          height: '40px', 
          borderWidth: '4px',
          borderColor: 'var(--navy-primary)',
          borderTopColor: 'transparent'
        }}></div>
      </div>
    );
  }

  if (!isAuthenticated()) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (allowedRoles && !hasAnyRole(allowedRoles)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return children;
};

// Temporary placeholder components for dashboards
const NotFound = () => (
  <div style={{ padding: '2rem', textAlign: 'center' }}>
    <h1>404 - Page Not Found</h1>
    <p>The page you're looking for doesn't exist.</p>
  </div>
);

const Unauthorized = () => (
  <div style={{ padding: '2rem', textAlign: 'center' }}>
    <h1>401 - Unauthorized</h1>
    <p>You don't have permission to access this page.</p>
  </div>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.LOGIN} replace />} />
          <Route path={ROUTES.LOGIN} element={<Login />} />
          <Route path={ROUTES.REGISTER} element={<Register />} />

          {/* Personnel Routes */}
          <Route
            path={ROUTES.PERSONNEL_DASHBOARD}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.PERSONNEL]}>
                <PersonnelDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PERSONNEL_COURSES}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.PERSONNEL]}>
                <PersonnelCourses />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PERSONNEL_AVAILABLE_COURSES}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.PERSONNEL]}>
                <AvailableCourses />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PERSONNEL_CERTIFICATES}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.PERSONNEL]}>
                <PersonnelCertificates />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PERSONNEL_PROFILE}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.PERSONNEL]}>
                <PersonnelProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PERSONNEL_CHANGE_PASSWORD}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.PERSONNEL]}>
                <PersonnelChangePassword />
              </ProtectedRoute>
            }
          />

          {/* Moderator Routes */}
          <Route
            path={ROUTES.MODERATOR_DASHBOARD}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.MODERATOR]}>
                <ModeratorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.MODERATOR_COURSES}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.MODERATOR]}>
                <ModeratorCourses />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.MODERATOR_COURSE_DETAIL}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.MODERATOR]}>
                <CoursePersonnel />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.MODERATOR_CHANGE_PASSWORD}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.MODERATOR]}>
                <ModeratorChangePassword />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path={ROUTES.ADMIN_DASHBOARD}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.SUPER_ADMIN]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_PERSONNEL}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.SUPER_ADMIN]}>
                <AdminPersonnel />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_MODERATORS}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.SUPER_ADMIN]}>
                <AdminModerators />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_COURSES}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.SUPER_ADMIN]}>
                <AdminCourses />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_AUDIT_LOGS}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.SUPER_ADMIN]}>
                <AdminAuditLogs />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_CHANGE_PASSWORD}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.SUPER_ADMIN]}>
                <AdminChangePassword />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_EDIT_PROFILE}
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.SUPER_ADMIN]}>
                <AdminEditProfile />
              </ProtectedRoute>
            }
          />

          {/* Error Routes */}
          <Route path={ROUTES.UNAUTHORIZED} element={<Unauthorized />} />
          <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
