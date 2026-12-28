// Nigerian Navy Training Management System - Personnel Profile
import { useState, useEffect } from 'react';
import { personnelAPI } from '../../services/api';
import DashboardLayout from '../../components/common/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { formatDate, getInitials } from '../../utils/helpers';

const PersonnelProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await personnelAPI.getProfile();
      setProfile(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading profile...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="dashboard-header">
          <h1>My Profile</h1>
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
        <h1>My Profile</h1>
        <p>View and manage your personal information</p>
      </div>

      <div className="profile-container">
        {/* Profile Header Card */}
        <div className="profile-header-card">
          <div className="profile-avatar-large">
            {getInitials(profile?.fullName || user?.fullName || 'User')}
          </div>
          <div className="profile-header-info">
            <h2>{profile?.fullName || user?.fullName}</h2>
            <p className="profile-service-number">
              {profile?.navyServiceNumber || user?.navyServiceNumber}
            </p>
            <span className={`status-badge ${profile?.isActive ? 'active' : 'inactive'}`}>
              {profile?.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Personal Information */}
        <div className="content-card">
          <div className="content-card-header">
            <h2 className="content-card-title">Personal Information</h2>
          </div>
          <div className="content-card-body">
            <div className="profile-grid">
              <div className="profile-field">
                <label>Full Name</label>
                <p>{profile?.fullName}</p>
              </div>
              <div className="profile-field">
                <label>Navy Service Number</label>
                <p>{profile?.navyServiceNumber}</p>
              </div>
              <div className="profile-field">
                <label>Personnel ID</label>
                <p>{profile?.personnelId}</p>
              </div>
              <div className="profile-field">
                <label>Email Address</label>
                <p>{profile?.email || 'Not provided'}</p>
              </div>
              <div className="profile-field">
                <label>Rank</label>
                <p>{profile?.rank || 'Not specified'}</p>
              </div>
              <div className="profile-field">
                <label>Service Category</label>
                <p>{profile?.serviceCategory || 'Not specified'}</p>
              </div>
              <div className="profile-field">
                <label>Unit/Department</label>
                <p>{profile?.unitDepartment || 'Not specified'}</p>
              </div>
              <div className="profile-field">
                <label>Role</label>
                <p>{profile?.role}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Account Information */}
        <div className="content-card">
          <div className="content-card-header">
            <h2 className="content-card-title">Account Information</h2>
          </div>
          <div className="content-card-body">
            <div className="profile-grid">
              <div className="profile-field">
                <label>Account Created</label>
                <p>{formatDate(profile?.createdAt)}</p>
              </div>
              <div className="profile-field">
                <label>Last Updated</label>
                <p>{formatDate(profile?.updatedAt)}</p>
              </div>
              {profile?.lastLoginAt && (
                <div className="profile-field">
                  <label>Last Login</label>
                  <p>{formatDate(profile?.lastLoginAt)}</p>
                </div>
              )}
              <div className="profile-field">
                <label>Account Status</label>
                <p>
                  <span className={`status-badge ${profile?.isActive ? 'active' : 'inactive'}`}>
                    {profile?.isActive ? 'Active' : 'Inactive'}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Training Statistics */}
        {profile?.statistics && (
          <div className="content-card">
            <div className="content-card-header">
              <h2 className="content-card-title">Training Statistics</h2>
            </div>
            <div className="content-card-body">
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-label">Total Courses</div>
                  <div className="stat-value">{profile.statistics.totalCourses || 0}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Completed</div>
                  <div className="stat-value">{profile.statistics.coursesCompleted || 0}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">In Progress</div>
                  <div className="stat-value">{profile.statistics.coursesInProgress || 0}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Certificates</div>
                  <div className="stat-value">{profile.statistics.totalCertificates || 0}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PersonnelProfile;
