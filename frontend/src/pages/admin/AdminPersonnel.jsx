// Nigerian Navy Training Management System - Admin Personnel Management
import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import DashboardLayout from '../../components/common/DashboardLayout';
import { formatDate } from '../../utils/helpers';

const AdminPersonnel = () => {
  const [personnel, setPersonnel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPersonnel();
  }, []);

  const fetchPersonnel = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminAPI.getPersonnel();
      // Handle paginated response - extract the items array
      const personnelData = response.data.data?.items || response.data.data || [];
      setPersonnel(Array.isArray(personnelData) ? personnelData : []);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load personnel');
      setPersonnel([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handlePromoteToModerator = async (person) => {
    if (!confirm(`Are you sure you want to promote ${person.fullName} to Moderator?`)) {
      return;
    }

    try {
      await adminAPI.updatePersonnel(person.id, { role: 'MODERATOR' });
      alert(`${person.fullName} has been promoted to Moderator!`);
      fetchPersonnel(); // Refresh the list
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to promote personnel');
    }
  };

  const filteredPersonnel = personnel.filter(
    (person) =>
      person.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.navyServiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.rank?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.unitDepartment?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading personnel...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <h1>Personnel Management</h1>
        <p>Manage all registered naval personnel</p>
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
          <h2 className="content-card-title">All Personnel ({filteredPersonnel.length})</h2>
          <div className="search-box">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
            <input
              type="text"
              placeholder="Search personnel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
        <div className="content-card-body">
          {filteredPersonnel.length > 0 ? (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Service Number</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Rank</th>
                    <th>Unit/Department</th>
                    <th>Service Category</th>
                    <th>Status</th>
                    <th>Registered</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPersonnel.map((person) => (
                    <tr key={person.id}>
                      <td className="font-mono">{person.navyServiceNumber}</td>
                      <td>{person.fullName}</td>
                      <td>{person.email || '-'}</td>
                      <td>{person.rank}</td>
                      <td>{person.unitDepartment}</td>
                      <td>{person.serviceCategory}</td>
                      <td>
                        <span
                          className={`status-badge ${person.isActive ? 'active' : 'inactive'}`}
                        >
                          {person.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{formatDate(person.createdAt)}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handlePromoteToModerator(person)}
                          title="Promote to Moderator"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ marginRight: '0.25rem' }}
                          >
                            <line x1="12" y1="19" x2="12" y2="5"></line>
                            <polyline points="5 12 12 5 19 12"></polyline>
                          </svg>
                          Promote
                        </button>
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
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M22 11c0-5.523-4.477-10-10-10S2 5.477 2 11"></path>
              </svg>
              <h3>No Personnel Found</h3>
              <p>
                {searchTerm
                  ? 'No personnel match your search criteria.'
                  : 'No personnel registered in the system yet.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminPersonnel;
