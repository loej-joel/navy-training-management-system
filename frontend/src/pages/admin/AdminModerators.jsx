// Nigerian Navy Training Management System - Admin Moderators Management
import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import DashboardLayout from '../../components/common/DashboardLayout';
import { formatDate } from '../../utils/helpers';

const AdminModerators = () => {
  const [moderators, setModerators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchModerators();
  }, []);

  const fetchModerators = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminAPI.getModerators();
      // Handle paginated response - extract the items array
      const moderatorsData = response.data.data?.items || response.data.data || [];
      setModerators(Array.isArray(moderatorsData) ? moderatorsData : []);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load moderators');
      setModerators([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading moderators...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <h1>Moderator Management</h1>
        <p>Manage course moderators and their assignments</p>
      </div>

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

      <div className="content-card">
        <div className="content-card-header">
          <h2 className="content-card-title">All Moderators ({moderators.length})</h2>
        </div>
        <div className="content-card-body">
          {moderators.length > 0 ? (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Service Number</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Rank</th>
                    <th>Unit/Department</th>
                    <th>Courses Assigned</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {moderators.map((moderator) => (
                    <tr key={moderator.id}>
                      <td className="font-mono">{moderator.navyServiceNumber}</td>
                      <td>{moderator.fullName}</td>
                      <td>{moderator.email || '-'}</td>
                      <td>{moderator.rank}</td>
                      <td>{moderator.unitDepartment}</td>
                      <td>{moderator.assignedCoursesCount || 0}</td>
                      <td>
                        <span
                          className={`status-badge ${moderator.isActive ? 'active' : 'inactive'}`}
                        >
                          {moderator.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{formatDate(moderator.createdAt)}</td>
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
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <line x1="19" y1="8" x2="19" y2="14"></line>
                <line x1="22" y1="11" x2="16" y2="11"></line>
              </svg>
              <h3>No Moderators Found</h3>
              <p>No moderators have been assigned in the system yet.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminModerators;
