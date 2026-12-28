// Nigerian Navy Training Management System - Assign Moderator Modal
import { useState } from 'react';
import { adminAPI } from '../../services/api';
import '../../styles/Modal.css';

const AssignModeratorModal = ({ course, moderators, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [selectedModeratorId, setSelectedModeratorId] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedModeratorId) {
      setError('Please select a moderator');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      await adminAPI.assignModeratorToCourse(course.id, selectedModeratorId);
      
      setSuccess(true);
      
      // Close modal after success
      setTimeout(() => {
        onClose(true); // true = refresh list
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to assign moderator');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={() => !loading && onClose(false)}>
      <div className="modal-content modern-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Assign Moderator</h2>
            <p className="modal-subtitle">Assign a moderator to manage this course</p>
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
                Moderator assigned successfully!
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

            <div className="course-info-box">
              <div className="course-info-icon">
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
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                </svg>
              </div>
              <div>
                <p className="course-info-name">{course.title || course.name}</p>
                <p className="course-info-code">{course.courseCode}</p>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="moderatorId">
                Select Moderator <span className="required">*</span>
              </label>
              <select
                id="moderatorId"
                value={selectedModeratorId}
                onChange={(e) => {
                  setSelectedModeratorId(e.target.value);
                  setError(null);
                }}
                required
                disabled={loading || moderators.length === 0}
                className="form-input"
              >
                <option value="">-- Choose a moderator --</option>
                {moderators.map((moderator) => (
                  <option key={moderator.id} value={moderator.id}>
                    {moderator.fullName} - {moderator.navyServiceNumber} ({moderator.rank || 'N/A'})
                  </option>
                ))}
              </select>
              {moderators.length === 0 && (
                <small className="form-hint" style={{ color: '#ef4444' }}>
                  No moderators available. Please promote personnel to moderator first.
                </small>
              )}
              {moderators.length > 0 && (
                <small className="form-hint">
                  Select from {moderators.length} available moderator{moderators.length !== 1 ? 's' : ''}
                </small>
              )}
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
              disabled={loading || moderators.length === 0 || success}
            >
              {loading ? (
                <>
                  <span className="btn-spinner"></span>
                  Assigning...
                </>
              ) : success ? (
                'Success!'
              ) : (
                'Assign Moderator'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignModeratorModal;
