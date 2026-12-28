// Nigerian Navy Training Management System - Course Add/Edit Modal
import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import '../../styles/Modal.css';

const CourseModal = ({ mode, course, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    courseCode: '',
    title: '',
    description: '',
    duration: '',
    status: 'ACTIVE',
  });

  useEffect(() => {
    if (mode === 'edit' && course) {
      setFormData({
        courseCode: course.courseCode || '',
        title: course.title || course.name || '',
        description: course.description || '',
        duration: course.duration || '',
        status: course.status || 'ACTIVE',
      });
    }
  }, [mode, course]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      if (mode === 'create') {
        await adminAPI.createCourse(formData);
      } else {
        await adminAPI.updateCourse(course.id, formData);
      }

      setSuccess(true);
      
      // Close modal after success
      setTimeout(() => {
        onClose(true); // true = refresh list
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.error?.message || `Failed to ${mode} course`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={() => !loading && onClose(false)}>
      <div className="modal-content modern-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{mode === 'create' ? 'Create New Course' : 'Edit Course'}</h2>
            <p className="modal-subtitle">
              {mode === 'create' 
                ? 'Add a new training course to the system' 
                : 'Update course information'}
            </p>
          </div>
          <button className="modal-close" onClick={() => !loading && onClose(false)} disabled={loading}>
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
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {success && (
              <div className="alert alert-success">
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
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                Course {mode === 'create' ? 'created' : 'updated'} successfully!
              </div>
            )}

            {error && (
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
                {error}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="courseCode">
                  Course Code <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="courseCode"
                  name="courseCode"
                  value={formData.courseCode}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="e.g., NTC-2024-001"
                  className="form-input"
                />
                <small className="form-hint">Unique identifier for the course</small>
              </div>

              <div className="form-group">
                <label htmlFor="status">
                  Status <span className="required">*</span>
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="form-input"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="title">
                Course Name <span className="required">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                disabled={loading}
                placeholder="e.g., Basic Naval Training"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="duration">Duration</label>
              <input
                type="text"
                id="duration"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                disabled={loading}
                placeholder="e.g., 6 weeks, 3 months"
                className="form-input"
              />
              <small className="form-hint">Optional: How long the course takes</small>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                disabled={loading}
                rows="4"
                placeholder="Enter a detailed description of the course..."
                className="form-input"
              />
              <small className="form-hint">Provide details about what the course covers</small>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onClose(false)}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || success}
            >
              {loading ? (
                <>
                  <span className="btn-spinner"></span>
                  {mode === 'create' ? 'Creating...' : 'Updating...'}
                </>
              ) : success ? (
                'Success!'
              ) : (
                mode === 'create' ? 'Create Course' : 'Update Course'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseModal;
