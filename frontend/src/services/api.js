// Nigerian Navy Training Management System - API Service
import axios from 'axios';
import { API_BASE_URL, STORAGE_KEYS } from '../utils/constants';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
        
        if (refreshToken) {
          // Try to refresh the token
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });
          
          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          
          // Update tokens
          localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed - clear tokens and redirect to login
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER_DATA);
        
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// API Methods

// Authentication
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  changePassword: (data) => api.post('/auth/change-password', data),
};

// Personnel
export const personnelAPI = {
  getDashboard: () => api.get('/personnel/me/dashboard'),
  getCourses: () => api.get('/personnel/me/courses'),
  getCertificates: () => api.get('/personnel/me/certificates'),
  getProfile: () => api.get('/personnel/me/profile'),
  getAvailableCourses: () => api.get('/personnel/available-courses'),
  enrollInCourse: (courseId) => api.post(`/personnel/enroll/${courseId}`),
  search: (query) => api.get(`/personnel/search?q=${encodeURIComponent(query)}`),
};

// Moderator
export const moderatorAPI = {
  getDashboard: () => api.get('/moderator/dashboard'),
  getCourses: () => api.get('/moderator/courses'),
  getCoursePersonnel: (courseId) => api.get(`/moderator/courses/${courseId}/personnel`),
  approveEnrollment: (enrollmentId, action, reason) => 
    api.patch(`/moderator/enrollments/${enrollmentId}/approve`, { action, reason }),
};

// Admin
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  
  // Personnel Management
  getPersonnel: (params) => api.get('/admin/personnel', { params }),
  getAllPersonnel: (params) => api.get('/admin/personnel', { params }),
  getPersonnelById: (id) => api.get(`/admin/personnel/${id}`),
  updatePersonnel: (id, data) => api.patch(`/admin/personnel/${id}`, data),
  
  // Moderator Management
  getModerators: (params) => api.get('/admin/moderators', { params }),
  getAllModerators: (params) => api.get('/admin/moderators', { params }),
  getModeratorById: (id) => api.get(`/admin/moderators/${id}`),
  
  // Course Management
  getCourses: (params) => api.get('/admin/courses', { params }),
  getAllCourses: (params) => api.get('/admin/courses', { params }),
  getCourseById: (id) => api.get(`/admin/courses/${id}`),
  createCourse: (data) => api.post('/admin/courses', data),
  updateCourse: (id, data) => api.patch(`/admin/courses/${id}`, data),
  deleteCourse: (id) => api.delete(`/admin/courses/${id}`),
  
  // Course-Moderator Assignment
  assignModeratorToCourse: (courseId, moderatorId) => 
    api.post(`/admin/courses/${courseId}/moderators`, { moderatorId }),
  removeModerator: (courseId, moderatorId) => 
    api.delete(`/admin/courses/${courseId}/moderators/${moderatorId}`),
  
  // Course Completions
  getCourseCompletions: (courseId, params) => 
    api.get(`/admin/courses/${courseId}/completions`, { params }),
  
  // Audit Logs
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
};

// Documents
export const documentsAPI = {
  upload: (formData) => api.post('/documents', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  download: (documentId) => api.get(`/documents/${documentId}/download`, {
    responseType: 'blob',
  }),
  delete: (documentId) => api.delete(`/documents/${documentId}`),
};

export default api;
