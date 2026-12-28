// Nigerian Navy Training Management System - Course Personnel
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { moderatorAPI } from '../../services/api';
import DashboardLayout from '../../components/common/DashboardLayout';
import { formatDate } from '../../utils/helpers';

const CoursePersonnel = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [personnel, setPersonnel] = useState([]);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchCoursePersonnel();
  }, [courseId]);

  const fetchCoursePersonnel = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await moderatorAPI.getCoursePersonnel(courseId);
      setPersonnel(response.data.data.personnel || []);
      setCourse(response.data.data.course || null);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load course personnel');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (enrollmentId) => {
    if (!confirm('Are you sure you want to approve this enrollment?')) return;
    
    try {
      setProcessingId(enrollmentId);
      await moderatorAPI.approveEnrollment(enrollmentId, 'approve');
      await fetchCoursePersonnel(); // Refresh the list
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to approve enrollment');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (enrollmentId) => {
    const reason = prompt('Please provide a reason for rejection (optional):');
    if (reason === null) return; // User cancelled
    
    try {
      setProcessingId(enrollmentId);
      await moderatorAPI.approveEnrollment(enrollmentId, 'reject', reason);
      await fetchCoursePersonnel(); // Refresh the list
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to reject enrollment');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading course personnel...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="dashboard-header">
          <button onClick={() => navigate(-1)} className="btn btn-secondary">
            Back
          </button>
          <h1>Course Personnel</h1>
        </div>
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
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <div>
          <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            Back
          </button>
          <h1>{course?.name || 'Course Personnel'}</h1>
          <p>{course?.courseCode} - {personnel.length} enrolled</p>
        </div>
      </div>

      <div className="content-card">
        <div className="content-card-header">
          <h2 className="content-card-title">Enrolled Personnel</h2>
        </div>
        <div className="content-card-body">
          {personnel.length > 0 ? (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Service Number</th>
                    <th>Full Name</th>
                    <th>Rank</th>
                    <th>Unit/Department</th>
                    <th>Status</th>
                    <th>Enrolled Date</th>
                    <th>Completed Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {personnel.map((enrollment) => (
                    <tr key={enrollment.id}>
                      <td>{enrollment.personnel?.navyServiceNumber}</td>
                      <td>{enrollment.personnel?.fullName}</td>
                      <td>{enrollment.personnel?.rank}</td>
                      <td>{enrollment.personnel?.unitDepartment}</td>
                      <td>
                        <span className={`status-badge ${enrollment.status.toLowerCase()}`}>
                          {enrollment.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{formatDate(enrollment.enrolledAt)}</td>
                      <td>
                        {enrollment.completedAt
                          ? formatDate(enrollment.completedAt)
                          : '-'}
                      </td>
                      <td>
                        {enrollment.status === 'PENDING' && (
                          <div className="action-buttons">
                            <button
                              onClick={() => handleApprove(enrollment.id)}
                              className="btn btn-sm btn-success"
                              disabled={processingId === enrollment.id}
                            >
                              {processingId === enrollment.id ? 'Processing...' : 'Approve'}
                            </button>
                            <button
                              onClick={() => handleReject(enrollment.id)}
                              className="btn btn-sm btn-danger"
                              disabled={processingId === enrollment.id}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                        {enrollment.status !== 'PENDING' && '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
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
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <h3>No Personnel Enrolled</h3>
              <p>No personnel have been enrolled in this course yet.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CoursePersonnel;
