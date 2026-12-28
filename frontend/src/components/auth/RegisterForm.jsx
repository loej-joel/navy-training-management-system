// Nigerian Navy Training Management System - Register Form Component
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { validatePassword } from '../../utils/helpers';
import { NAVY_RANKS, SERVICE_CATEGORIES } from '../../utils/constants';

const RegisterForm = ({ onSuccess }) => {
  const { register, loading, error: authError, setError } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    navyServiceNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
    rank: '',
    unitDepartment: '',
    serviceCategory: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    // Full Name validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = 'Full name must be at least 3 characters';
    }

    // Navy Service Number validation
    if (!formData.navyServiceNumber.trim()) {
      newErrors.navyServiceNumber = 'Navy Service Number is required';
    } else if (!/^[A-Z]{2}\d{6}$/.test(formData.navyServiceNumber.trim())) {
      newErrors.navyServiceNumber = 'Invalid format (e.g., NN123456)';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Invalid email format';
    }

    // Password validation
    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.errors[0];
    }

    // Confirm Password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Rank validation
    if (!formData.rank) {
      newErrors.rank = 'Rank is required';
    }

    // Unit/Department validation
    if (!formData.unitDepartment.trim()) {
      newErrors.unitDepartment = 'Unit/Department is required';
    }

    // Service Category validation
    if (!formData.serviceCategory) {
      newErrors.serviceCategory = 'Service Category is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const registrationData = {
      fullName: formData.fullName.trim(),
      navyServiceNumber: formData.navyServiceNumber.trim().toUpperCase(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      rank: formData.rank,
      unitDepartment: formData.unitDepartment.trim(),
      serviceCategory: formData.serviceCategory,
    };

    const result = await register(registrationData);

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

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="fullName" className="form-label">
            Full Name <span className="required">*</span>
          </label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            className={`form-input ${errors.fullName ? 'error' : ''}`}
            placeholder="e.g., John Doe"
            value={formData.fullName}
            onChange={handleChange}
            disabled={loading}
            autoComplete="name"
          />
          {errors.fullName && <span className="form-error">{errors.fullName}</span>}
        </div>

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
      </div>

      <div className="form-group">
        <label htmlFor="email" className="form-label">
          Email Address <span className="required">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          className={`form-input ${errors.email ? 'error' : ''}`}
          placeholder="e.g., john.doe@navy.mil"
          value={formData.email}
          onChange={handleChange}
          disabled={loading}
          autoComplete="email"
        />
        {errors.email && <span className="form-error">{errors.email}</span>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="rank" className="form-label">
            Rank <span className="required">*</span>
          </label>
          <select
            id="rank"
            name="rank"
            className={`form-input ${errors.rank ? 'error' : ''}`}
            value={formData.rank}
            onChange={handleChange}
            disabled={loading}
          >
            <option value="">Select Rank</option>
            {Object.entries(NAVY_RANKS).map(([key, value]) => (
              <option key={key} value={value}>
                {value}
              </option>
            ))}
          </select>
          {errors.rank && <span className="form-error">{errors.rank}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="serviceCategory" className="form-label">
            Service Category <span className="required">*</span>
          </label>
          <select
            id="serviceCategory"
            name="serviceCategory"
            className={`form-input ${errors.serviceCategory ? 'error' : ''}`}
            value={formData.serviceCategory}
            onChange={handleChange}
            disabled={loading}
          >
            <option value="">Select Category</option>
            {Object.entries(SERVICE_CATEGORIES).map(([key, value]) => (
              <option key={key} value={value}>
                {value}
              </option>
            ))}
          </select>
          {errors.serviceCategory && (
            <span className="form-error">{errors.serviceCategory}</span>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="unitDepartment" className="form-label">
          Unit/Department <span className="required">*</span>
        </label>
        <input
          type="text"
          id="unitDepartment"
          name="unitDepartment"
          className={`form-input ${errors.unitDepartment ? 'error' : ''}`}
          placeholder="e.g., Naval Engineering Department"
          value={formData.unitDepartment}
          onChange={handleChange}
          disabled={loading}
        />
        {errors.unitDepartment && (
          <span className="form-error">{errors.unitDepartment}</span>
        )}
      </div>

      <div className="form-row">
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
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              autoComplete="new-password"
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
          <small className="form-hint">
            Min 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character
          </small>
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword" className="form-label">
            Confirm Password <span className="required">*</span>
          </label>
          <div className="password-input-wrapper">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              id="confirmPassword"
              name="confirmPassword"
              className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              disabled={loading}
            >
              {showConfirmPassword ? (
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
          {errors.confirmPassword && (
            <span className="form-error">{errors.confirmPassword}</span>
          )}
        </div>
      </div>

      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? (
          <>
            <span className="spinner"></span>
            Creating Account...
          </>
        ) : (
          'Register'
        )}
      </button>
    </form>
  );
};

export default RegisterForm;
