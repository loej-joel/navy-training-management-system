// Nigerian Navy Training Management System - Admin Courses Management
import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import DashboardLayout from '../../components/common/DashboardLayout';
import { formatDate } from '../../utils/helpers';
import CourseModal from '../../components/admin/CourseModal';
import AssignModeratorModal from '../../components/admin/AssignModeratorModal';

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [moderators, setModerators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'

  useEffect(() => {
    fetchCourses();
    fetchModerators();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminAPI.getCourses();
      const coursesData = response.data.data?.items || response.data.data || [];
      setCourses(Array.isArray(coursesData) ? coursesData : []);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load courses');
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchModerators = async () => {
    try {
      const response = await adminAPI.getModerators();
      const moderatorsData = response.data.data?.items || response.data.data || [];
      setModerators(Array.isArray(moderatorsData) ? moderatorsData : []);
    } catch (err) {
      console.error('Failed to load moderators:', err);
    }
  };

  const handleAddCourse = () => {
    setSelectedCourse(null);
    setModalMode('create');
    setShowCourseModal(true);
  };

  const handleEditCourse = (course) => {
    setSelectedCourse(course);
    setModalMode('edit');
    setShowCourseModal(true);
  };

  const handleDeleteCourse = async (courseId) => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }

    try {
      await adminAPI.deleteCourse(courseId);
      fetchCourses(); // Refresh the list
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to delete course');
    }
  };

  const handleAssignModerator = (course) => {
    setSelectedCourse(course);
    setShowAssignModal(true);
  };

  const handleCourseModalClose = (shouldRefresh) => {
    setShowCourseModal(false);
    setSelectedCourse(null);
    if (shouldRefresh) {
      fetchCourses();
    }
  };

  const handleAssignModalClose = (shouldRefresh) => {
    setShowAssignModal(false);
    setSelectedCourse(null);
    if (shouldRefresh) {
      fetchCourses();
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
        <div>
          <h1>Course Management</h1>
          <p>Manage all training courses and assignments</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddCourse}>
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
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Add New Course
        </button>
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
          <h2 className="content-card-title">All Courses ({courses.length})</h2>
        </div>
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
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <line x1="19" y1="8" x2="19" y2="14"></line>
                          <line x1="22" y1="11" x2="16" y2="11"></line>
                        </svg>
                        <span>{course.moderatorCount || 0} moderators</span>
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
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                          <line x1="16" y1="2" x2="16" y2="6"></line>
                          <line x1="8" y1="2" x2="8" y2="6"></line>
                          <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span>Created: {formatDate(course.createdAt)}</span>
                      </div>
                    </div>
                    <div className="course-actions">
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => handleAssignModerator(course)}
                        title="Assign Moderator"
                      >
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
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <line x1="19" y1="8" x2="19" y2="14"></line>
                          <line x1="22" y1="11" x2="16" y2="11"></line>
                        </svg>
                        Assign Moderator
                      </button>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => handleEditCourse(course)}
                        title="Edit Course"
                      >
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
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteCourse(course.id)}
                        title="Delete Course"
                      >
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
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                        Delete
                      </button>
                    </div>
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
              <p>No training courses have been created yet.</p>
              <button className="btn btn-primary" onClick={handleAddCourse} style={{ marginTop: '1rem' }}>
                Add Your First Course
              </button>
            </div>
          )}
        </div>
      </div>

      {showCourseModal && (
        <CourseModal
          mode={modalMode}
          course={selectedCourse}
          onClose={handleCourseModalClose}
        />
      )}

      {showAssignModal && selectedCourse && (
        <AssignModeratorModal
          course={selectedCourse}
          moderators={moderators}
          onClose={handleAssignModalClose}
        />
      )}
    </DashboardLayout>
  );
};

export default AdminCourses;
