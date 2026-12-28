// Nigerian Navy Training Management System - Register Page
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RegisterForm from '../components/auth/RegisterForm';
import { ROUTES, USER_ROLES } from '../utils/constants';

const Register = () => {
  const navigate = useNavigate();
  const { isAuthenticated, getUserRole } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated()) {
      const role = getUserRole();
      switch (role) {
        case USER_ROLES.PERSONNEL:
          navigate(ROUTES.PERSONNEL_DASHBOARD, { replace: true });
          break;
        case USER_ROLES.MODERATOR:
          navigate(ROUTES.MODERATOR_DASHBOARD, { replace: true });
          break;
        case USER_ROLES.SUPER_ADMIN:
          navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
          break;
        default:
          navigate(ROUTES.HOME, { replace: true });
      }
    }
  }, [isAuthenticated, getUserRole, navigate]);

  const handleRegisterSuccess = (user) => {
    // After registration, redirect to personnel dashboard (default role)
    navigate(ROUTES.PERSONNEL_DASHBOARD, { replace: true });
  };

  return (
    <div className="auth-container">
      <div className="auth-box auth-box-large">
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
          <h2>Create Your Account</h2>
          <p className="auth-subtitle">Join the Nigerian Navy Training Management System</p>

          <RegisterForm onSuccess={handleRegisterSuccess} />

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to={ROUTES.LOGIN} className="auth-link">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="auth-info">
        <div className="auth-info-content">
          <h2>📚 Get Started Today</h2>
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
              Quick and easy registration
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
              Secure account with encrypted data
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
              Instant access to training materials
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
              Professional certificate generation
            </li>
          </ul>

          <div className="auth-info-note">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
            <p>
              <strong>Note:</strong> Your Navy Service Number will be used as your unique
              identifier throughout the system.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
