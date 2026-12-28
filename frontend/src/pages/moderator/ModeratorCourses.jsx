// Nigerian Navy Training Management System - Moderator Courses
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { moderatorAPI } from '../../services/api';
import DashboardLayout from '../../components/common/DashboardLayout';
import { ROUTES } from '../../utils/constants';

const ModeratorCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await moderatorAPI.getCourses();
      setCourses(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load courses');
    } finally {
      setLoading(false);
    }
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
        <h1>Manage Courses</h1>
        <p>View and manage your assigned training courses</p>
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
        <div className="content-card-body">
          {courses.length > 0 ? (
            <div className="courses-list">
              {courses.map((course) => (
                <div key={course.id} className="course-item-detailed">
                  <div className="course-header">
                    <div>
                      <h4>{course.title || course.name}</h4>
                      <p className="course-code">{course.courseCode}</p>
                    </div>
                    <span className={`status-badge ${course.status.toLowerCase()}`}>
                      {course.status}
                    </span>
                  </div>
                  <p className="course-description">
                    {course.description || 'No description available'}
                  </p>
                  <div className="course-footer">
                    <div className="course-stats">
                      <div className="stat-item-small">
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
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        <span>{course.enrollmentCount || 0} enrolled</span>
                      </div>
                      {course.duration && (
                        <div className="stat-item-small">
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
                          <span>{course.duration}</span>
                        </div>
                      )}
                    </div>
                    <Link
                      to={ROUTES.MODERATOR_COURSE_DETAIL.replace(':courseId', course.id)}
                      className="btn btn-primary btn-sm"
                    >
                      View Personnel
                    </Link>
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
              <h3>No Courses Assigned</h3>
              <p>You have not been assigned to manage any courses yet.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ModeratorCourses;
