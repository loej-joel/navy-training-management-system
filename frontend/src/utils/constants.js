// API Configuration
export const API_BASE_URL = 'http://localhost:3000/api/v1';

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
  },
  
  // Personnel
  PERSONNEL: {
    DASHBOARD: '/personnel/me/dashboard',
    COURSES: '/personnel/me/courses',
    CERTIFICATES: '/personnel/me/certificates',
    PROFILE: '/personnel/me/profile',
    SEARCH: '/personnel/search',
  },
  
  // Moderator
  MODERATOR: {
    DASHBOARD: '/moderator/dashboard',
    COURSES: '/moderator/courses',
    COURSE_PERSONNEL: (courseId) => `/moderator/courses/${courseId}/personnel`,
  },
  
  // Admin
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    PERSONNEL: '/admin/personnel',
    PERSONNEL_BY_ID: (id) => `/admin/personnel/${id}`,
    MODERATORS: '/admin/moderators',
    MODERATOR_BY_ID: (id) => `/admin/moderators/${id}`,
    COURSES: '/admin/courses',
    COURSE_BY_ID: (id) => `/admin/courses/${id}`,
    ASSIGN_MODERATOR: (courseId) => `/admin/courses/${courseId}/moderators`,
    REMOVE_MODERATOR: (courseId, moderatorId) => `/admin/courses/${courseId}/moderators/${moderatorId}`,
    COURSE_COMPLETIONS: (courseId) => `/admin/courses/${courseId}/completions`,
    AUDIT_LOGS: '/admin/audit-logs',
  },
  
  // Documents
  DOCUMENTS: {
    UPLOAD: '/documents',
    DOWNLOAD: (documentId) => `/documents/${documentId}/download`,
    DELETE: (documentId) => `/documents/${documentId}`,
  },
};

// User Roles
export const USER_ROLES = {
  PERSONNEL: 'PERSONNEL',
  MODERATOR: 'MODERATOR',
  SUPER_ADMIN: 'SUPER_ADMIN',
};

// Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  USER_DATA: 'userData',
};

// Course Status
export const COURSE_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  ARCHIVED: 'ARCHIVED',
};

// Enrollment Status
export const ENROLLMENT_STATUS = {
  ENROLLED: 'ENROLLED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  DROPPED: 'DROPPED',
};

// Service Categories
export const SERVICE_CATEGORIES = {
  ACTIVE_DUTY: 'Active Duty',
  RESERVE: 'Reserve',
  RETIRED: 'Retired',
  CIVILIAN: 'Civilian',
};

// Navy Ranks
export const NAVY_RANKS = {
  SEAMAN: 'Seaman',
  ABLE_SEAMAN: 'Able Seaman',
  LEADING_SEAMAN: 'Leading Seaman',
  PETTY_OFFICER: 'Petty Officer',
  CHIEF_PETTY_OFFICER: 'Chief Petty Officer',
  MASTER_CHIEF_PETTY_OFFICER: 'Master Chief Petty Officer',
  SUB_LIEUTENANT: 'Sub Lieutenant',
  LIEUTENANT: 'Lieutenant',
  LIEUTENANT_COMMANDER: 'Lieutenant Commander',
  COMMANDER: 'Commander',
  CAPTAIN: 'Captain',
  COMMODORE: 'Commodore',
  REAR_ADMIRAL: 'Rear Admiral',
  VICE_ADMIRAL: 'Vice Admiral',
  ADMIRAL: 'Admiral',
};

// File Upload
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  ALLOWED_EXTENSIONS: ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'],
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
};

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  
  // Personnel Routes
  PERSONNEL_DASHBOARD: '/personnel/dashboard',
  PERSONNEL_COURSES: '/personnel/courses',
  PERSONNEL_AVAILABLE_COURSES: '/personnel/available-courses',
  PERSONNEL_CERTIFICATES: '/personnel/certificates',
  PERSONNEL_PROFILE: '/personnel/profile',
  PERSONNEL_CHANGE_PASSWORD: '/personnel/change-password',
  
  // Moderator Routes
  MODERATOR_DASHBOARD: '/moderator/dashboard',
  MODERATOR_COURSES: '/moderator/courses',
  MODERATOR_COURSE_DETAIL: '/moderator/courses/:courseId',
  MODERATOR_CHANGE_PASSWORD: '/moderator/change-password',
  
  // Admin Routes
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_PERSONNEL: '/admin/personnel',
  ADMIN_MODERATORS: '/admin/moderators',
  ADMIN_COURSES: '/admin/courses',
  ADMIN_AUDIT_LOGS: '/admin/audit-logs',
  ADMIN_CHANGE_PASSWORD: '/admin/change-password',
  ADMIN_EDIT_PROFILE: '/admin/edit-profile',
  
  // Error Routes
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/401',
};
