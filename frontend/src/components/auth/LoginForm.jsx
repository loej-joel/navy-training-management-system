// Nigerian Navy Training Management System - Login Form Component
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { validatePassword } from '../../utils/helpers';

const LoginForm = ({ onSuccess }) => {
  const { login, loading, error: authError, setError } = useAuth();
  const [formData, setFormData] = useState({
    navyServiceNumber: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
    if (authError) {
      setError(null);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.navyServiceNumber.trim()) {
      newErrors.navyServiceNumber = 'Navy Service Number is required';
    } else {
      const serviceNumber = formData.navyServiceNumber.trim();
      // Allow standard format (NN123456), admin accounts (ADMIN001), or moderator accounts (MOD001)
      const isValidFormat = /^[A-Z]{2}\d{6}$/.test(serviceNumber) || 
                           /^ADMIN\d{3}$/.test(serviceNumber) || 
                           /^MOD\d{3}$/.test(serviceNumber);
      if (!isValidFormat) {
        newErrors.navyServiceNumber = 'Invalid format (e.g., NN123456)';
      }
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const result = await login({
      navyServiceNumber: formData.navyServiceNumber.trim().toUpperCase(),
      password: formData.password,
    });

    if (result.success) {
      onSuccess?.(result.user);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      {authError && (
        <div className="alert alert-error">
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
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          {authError}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="navyServiceNumber" className="form-label">
          Navy Service Number <span className="required">*</span>
        </label>
        <input
          type="text"
          id="navyServiceNumber"
          name="navyServiceNumber"
          className={`form-input ${errors.navyServiceNumber ? 'error' : ''}`}
          placeholder="e.g., NN123456"
          value={formData.navyServiceNumber}
          onChange={handleChange}
          disabled={loading}
          autoComplete="username"
          maxLength={8}
        />
        {errors.navyServiceNumber && (
          <span className="form-error">{errors.navyServiceNumber}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="password" className="form-label">
          Password <span className="required">*</span>
        </label>
        <div className="password-input-wrapper">
          <input
            type={showPassword ? 'text' : 'password'}
            id="password"
            name="password"
            className={`form-input ${errors.password ? 'error' : ''}`}
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            disabled={loading}
            autoComplete="current-password"
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            disabled={loading}
          >
            {showPassword ? (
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
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
              </svg>
            ) : (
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
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            )}
          </button>
        </div>
        {errors.password && <span className="form-error">{errors.password}</span>}
      </div>

      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? (
          <>
            <span className="spinner"></span>
            Logging in...
          </>
        ) : (
          'Login'
        )}
      </button>
    </form>
  );
};

export default LoginForm;
