// Nigerian Navy Training Management System - Personnel Courses
import { useState, useEffect } from 'react';
import { personnelAPI } from '../../services/api';
import DashboardLayout from '../../components/common/DashboardLayout';
import { formatDate } from '../../utils/helpers';

const PersonnelCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await personnelAPI.getCourses();
      setCourses(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter((enrollment) => {
    if (filter === 'ALL') return true;
    return enrollment.status === filter;
  });

  const statusCounts = {
    ALL: courses.length,
    ENROLLED: courses.filter((e) => e.status === 'ENROLLED').length,
    IN_PROGRESS: courses.filter((e) => e.status === 'IN_PROGRESS').length,
    COMPLETED: courses.filter((e) => e.status === 'COMPLETED').length,
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading courses...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <h1>My Courses</h1>
        <p>View and manage your enrolled training courses</p>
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

      {/* Filter Tabs */}
      <div className="filter-tabs">
        {['ALL', 'ENROLLED', 'IN_PROGRESS', 'COMPLETED'].map((status) => (
          <button
            key={status}
            className={`filter-tab ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status.replace('_', ' ')}
            <span className="filter-count">{statusCounts[status]}</span>
          </button>
        ))}
      </div>

      {/* Courses List */}
      <div className="content-card">
        <div className="content-card-body">
          {filteredCourses.length > 0 ? (
            <div className="courses-list">
              {filteredCourses.map((enrollment) => (
                <div key={enrollment.id} className="course-item-detailed">
                  <div className="course-header">
                    <div>
                      <h4>{enrollment.course?.name}</h4>
                      <p className="course-code">{enrollment.course?.courseCode}</p>
                    </div>
                    <span className={`status-badge ${enrollment.status.toLowerCase()}`}>
                      {enrollment.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="course-description">
                    {enrollment.course?.description || 'No description available'}
                  </p>
                  <div className="course-footer">
                    <div className="course-dates">
                      <div className="date-item">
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
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                          <line x1="16" y1="2" x2="16" y2="6"></line>
                          <line x1="8" y1="2" x2="8" y2="6"></line>
                          <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span>Enrolled: {formatDate(enrollment.enrolledAt)}</span>
                      </div>
                      {enrollment.completedAt && (
                        <div className="date-item">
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
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                            <polyline points="22 4 12 14.01 9 11.01"></polyline>
                          </svg>
                          <span>Completed: {formatDate(enrollment.completedAt)}</span>
                        </div>
                      )}
                    </div>
                    {enrollment.course?.duration && (
                      <div className="course-duration">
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
                          <circle cx="12" cy="12" r="10"></circle>
                          <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        <span>{enrollment.course.duration}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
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
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
              </svg>
              <h3>No Courses Found</h3>
              <p>
                {filter === 'ALL'
                  ? 'You have not enrolled in any courses yet.'
                  : `You have no courses with status: ${filter.replace('_', ' ')}`}
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PersonnelCourses;
