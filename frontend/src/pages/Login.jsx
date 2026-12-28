// Nigerian Navy Training Management System - Login Page
import { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginForm from '../components/auth/LoginForm';
import { ROUTES, USER_ROLES } from '../utils/constants';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, getUserRole } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated()) {
      const from = location.state?.from?.pathname || getDefaultRoute();
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const getDefaultRoute = () => {
    const role = getUserRole();
    switch (role) {
      case USER_ROLES.PERSONNEL:
        return ROUTES.PERSONNEL_DASHBOARD;
      case USER_ROLES.MODERATOR:
        return ROUTES.MODERATOR_DASHBOARD;
      case USER_ROLES.SUPER_ADMIN:
        return ROUTES.ADMIN_DASHBOARD;
      default:
        return ROUTES.HOME;
    }
  };

  const handleLoginSuccess = (user) => {
    const from = location.state?.from?.pathname || getDefaultRoute();
    navigate(from, { replace: true });
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-header">
          <div className="auth-logo">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"></path>
              <path d="M17 18h1"></path>
              <path d="M12 18h1"></path>
              <path d="M7 18h1"></path>
            </svg>
          </div>
          <h1>Nigerian Navy Training</h1>
          <p>Training Management System</p>
        </div>

        <div className="auth-content">
          <h2>Welcome Back</h2>
          <p className="auth-subtitle">Login to access your training portal</p>

          <LoginForm onSuccess={handleLoginSuccess} />

          <div className="auth-footer">
            <p>
              Don't have an account?{' '}
              <Link to={ROUTES.REGISTER} className="auth-link">
                Register here
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="auth-info">
        <div className="auth-info-content">
          <h2>🚢 Track Your Naval Training</h2>
          <ul className="auth-features">
            <li>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              Access all your training courses
            </li>
            <li>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              Track your progress and achievements
            </li>
            <li>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              Download and print certificates
            </li>
            <li>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              View your complete training history
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;
