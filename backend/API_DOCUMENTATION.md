# Nigerian Navy Training Management System - API Documentation

## Table of Contents

1. [Overview](#overview)
2. [Base URL](#base-url)
3. [Authentication](#authentication)
4. [Response Format](#response-format)
5. [Error Handling](#error-handling)
6. [Rate Limiting](#rate-limiting)
7. [API Endpoints](#api-endpoints)
   - [Authentication](#authentication-endpoints)
   - [Personnel](#personnel-endpoints)
   - [Moderator](#moderator-endpoints)
   - [Admin](#admin-endpoints)
   - [Documents](#documents-endpoints)

---

## Overview

The Nigerian Navy Training Management System API is a RESTful API built with NestJS, TypeScript, and PostgreSQL. It provides secure access to training records, course management, and certificate issuance for Nigerian Naval personnel.

**Version**: 1.0.0  
**Protocol**: HTTPS (required in production)  
**Authentication**: JWT Bearer Token  
**Content-Type**: `application/json` (except file uploads: `multipart/form-data`)

---

## Base URL

```
Development: http://localhost:3000/api/v1
Production: https://your-domain.com/api/v1
```

**Interactive Documentation**: Visit `/api/docs` for Swagger UI (e.g., http://localhost:3000/api/docs)

---

## Authentication

### JWT Bearer Token

Most endpoints require authentication using JWT (JSON Web Tokens).

**How to authenticate:**

1. **Login** via `POST /auth/login` to receive an `accessToken`
2. **Include token** in the `Authorization` header of subsequent requests:

```http
Authorization: Bearer <your_access_token_here>
```

**Token Expiration:**
- Access Token: 30 minutes
- Refresh Token: 7 days

**Token Refresh:**
Use `POST /auth/refresh` with your refresh token to get a new access token.

---

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {
    // Response data here
  },
  "message": "Operation successful"
}
```

### Success Response (Paginated)

```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [] // Optional validation errors
  },
  "timestamp": "2024-12-07T10:30:00.000Z",
  "path": "/api/v1/endpoint"
}
```

---

## Error Handling

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input or validation failed |
| 401 | Unauthorized - Missing or invalid authentication token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Duplicate entry (e.g., Navy Service Number exists) |
| 422 | Unprocessable Entity - Validation error |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |

### Common Error Codes

- `UNAUTHORIZED` - Authentication required or token expired
- `FORBIDDEN` - Insufficient role permissions
- `NOT_FOUND` - Resource does not exist
- `CONFLICT` - Duplicate entry
- `VALIDATION_ERROR` - Input validation failed
- `BAD_REQUEST` - Invalid request format
- `TOO_MANY_REQUESTS` - Rate limit exceeded

---

## Rate Limiting

**Limit**: 100 requests per minute per user  
**Window**: 60 seconds

If exceeded, you'll receive a `429 Too Many Requests` response.

---

## API Endpoints

## Authentication Endpoints

### 1. Register Personnel

**POST** `/auth/register`

Create a new personnel account. Personnel ID is auto-generated.

**Access**: Public (no authentication required)

**Request Body:**

```json
{
  "fullName": "John Doe",
  "navyServiceNumber": "NN123456",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!",
  "email": "john.doe@navy.mil.ng",
  "rank": "Petty Officer",
  "unitDepartment": "Naval Operations",
  "serviceCategory": "Active Duty"
}
```

**Password Requirements:**
- Minimum 8 characters
- Must contain: uppercase, lowercase, number, special character

**Response: 201 Created**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "userId": "123e4567-e89b-12d3-a456-426614174000",
      "navyServiceNumber": "NN123456",
      "personnelId": "NP7X4K2M",
      "fullName": "John Doe",
      "email": "john.doe@navy.mil.ng",
      "rank": "Petty Officer",
      "role": "PERSONNEL"
    }
  }
}
```

---

### 2. Login

**POST** `/auth/login`

Authenticate user and receive JWT tokens.

**Access**: Public

**Request Body:**

```json
{
  "navyServiceNumber": "NN123456",
  "password": "SecurePass123!"
}
```

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "userId": "123e4567-e89b-12d3-a456-426614174000",
      "navyServiceNumber": "NN123456",
      "personnelId": "NP7X4K2M",
      "fullName": "John Doe",
      "role": "PERSONNEL"
    }
  }
}
```

---

### 3. Refresh Token

**POST** `/auth/refresh`

Get a new access token using a refresh token.

**Access**: Public

**Request Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 4. Logout

**POST** `/auth/logout`

Invalidate refresh tokens for the authenticated user.

**Access**: Authenticated users only

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "message": "Logout successful"
  }
}
```

---

## Personnel Endpoints

**Required Role**: `PERSONNEL`

### 1. Get Dashboard

**GET** `/personnel/me/dashboard`

Get personnel dashboard overview with course statistics.

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "totalAvailableCourses": 50,
    "coursesCompleted": 15,
    "coursesRemaining": 35,
    "completionPercentage": 30.0,
    "personnel": {
      "navyServiceNumber": "NN123456",
      "personnelId": "NP7X4K2M",
      "fullName": "John Doe",
      "rank": "Petty Officer",
      "unitDepartment": "Naval Operations"
    }
  }
}
```

---

### 2. Get My Courses

**GET** `/personnel/me/courses`

Get all courses enrolled by the authenticated personnel.

**Response: 200 OK**

```json
{
  "success": true,
  "data": [
    {
      "courseId": "123e4567-e89b-12d3-a456-426614174000",
      "courseCode": "NAV-101",
      "courseTitle": "Basic Navigation",
      "courseDescription": "Introduction to naval navigation",
      "status": "COMPLETED",
      "enrolledAt": "2024-01-15T10:30:00Z",
      "completedAt": "2024-02-20T14:45:00Z",
      "certificateAvailable": true
    }
  ]
}
```

---

### 3. Get My Certificates

**GET** `/personnel/me/certificates`

Get all certificates earned by the authenticated personnel.

**Response: 200 OK**

```json
{
  "success": true,
  "data": [
    {
      "documentId": "123e4567-e89b-12d3-a456-426614174000",
      "courseName": "Basic Navigation",
      "certificateTitle": "Certificate of Completion - Basic Navigation",
      "documentType": "CERTIFICATE",
      "uploadDate": "2024-02-20T15:00:00Z",
      "filename": "certificate_basic_nav.pdf",
      "fileSize": 524288,
      "mimeType": "application/pdf"
    }
  ]
}
```

---

### 4. Get My Profile

**GET** `/personnel/me/profile`

Get authenticated personnel profile information.

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "navyServiceNumber": "NN123456",
    "personnelId": "NP7X4K2M",
    "fullName": "John Doe",
    "email": "john.doe@navy.mil.ng",
    "rank": "Petty Officer",
    "unitDepartment": "Naval Operations",
    "serviceCategory": "Active Duty",
    "role": "PERSONNEL",
    "isActive": true,
    "createdAt": "2024-01-10T08:00:00Z",
    "lastLoginAt": "2024-12-07T10:30:00Z"
  }
}
```

---

## Moderator Endpoints

**Required Role**: `MODERATOR`

### 1. Get Dashboard

**GET** `/moderator/dashboard`

Get moderator dashboard overview.

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "assignedCourses": 5,
    "totalPersonnel": 45,
    "completedTrainees": 30,
    "pendingCertificates": 10,
    "moderator": {
      "navyServiceNumber": "MOD001",
      "personnelId": "NP8M3L5K",
      "fullName": "Jane Moderator",
      "rank": "Lieutenant"
    }
  }
}
```

---

### 2. Get Assigned Courses

**GET** `/moderator/courses`

Get all courses assigned to the authenticated moderator.

**Response: 200 OK**

```json
{
  "success": true,
  "data": [
    {
      "courseId": "123e4567-e89b-12d3-a456-426614174000",
      "courseCode": "NAV-101",
      "courseTitle": "Basic Navigation",
      "courseDescription": "Introduction to naval navigation",
      "status": "ACTIVE",
      "enrolledCount": 25,
      "completedCount": 15,
      "assignedAt": "2024-01-10T08:00:00Z"
    }
  ]
}
```

---

### 3. Get Course Personnel

**GET** `/moderator/courses/:courseId/personnel`

Get all personnel enrolled in a specific assigned course.

**URL Parameters:**
- `courseId` (UUID, required): Course ID

**Response: 200 OK**

```json
{
  "success": true,
  "data": [
    {
      "personnelId": "123e4567-e89b-12d3-a456-426614174000",
      "navyServiceNumber": "NN123456",
      "personnelIdCode": "NP7X4K2M",
      "fullName": "John Doe",
      "rank": "Petty Officer",
      "unitDepartment": "Naval Operations",
      "status": "COMPLETED",
      "enrolledAt": "2024-01-15T10:30:00Z",
      "completedAt": "2024-02-20T14:45:00Z",
      "certificateUploaded": true
    }
  ]
}
```

---

### 4. Search Personnel

**GET** `/personnel/search`

Search for personnel by name, Navy Service Number, or Personnel ID.

**Required Role**: `MODERATOR` or `SUPER_ADMIN`

**Query Parameters:**
- `q` (string, required): Search query

**Example:** `/personnel/search?q=John`

**Response: 200 OK**

```json
{
  "success": true,
  "data": [
    {
      "personnelId": "123e4567-e89b-12d3-a456-426614174000",
      "navyServiceNumber": "NN123456",
      "personnelIdCode": "NP7X4K2M",
      "fullName": "John Doe",
      "rank": "Petty Officer",
      "unitDepartment": "Naval Operations"
    }
  ]
}
```

---

## Admin Endpoints

**Required Role**: `SUPER_ADMIN`

### 1. Get Dashboard

**GET** `/admin/dashboard`

Get system-wide statistics and recent activities.

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "totalPersonnel": 150,
    "totalModerators": 12,
    "totalCourses": 45,
    "totalCompletedRecords": 320,
    "recentActivities": [
      {
        "action": "DOCUMENT_UPLOADED",
        "userName": "Jane Moderator",
        "timestamp": "2024-12-07T10:25:00Z"
      }
    ]
  }
}
```

---

### 2. Get All Personnel

**GET** `/admin/personnel`

Get paginated list of all personnel with optional filters.

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 20, max: 100)
- `search` (string, optional): Search by name or service number
- `rank` (string, optional): Filter by rank
- `unitDepartment` (string, optional): Filter by unit/department

**Example:** `/admin/personnel?page=1&limit=20&rank=Petty Officer`

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "navyServiceNumber": "NN123456",
        "personnelId": "NP7X4K2M",
        "fullName": "John Doe",
        "email": "john.doe@navy.mil.ng",
        "rank": "Petty Officer",
        "unitDepartment": "Naval Operations",
        "isActive": true,
        "createdAt": "2024-01-10T08:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

---

### 3. Get Personnel by ID

**GET** `/admin/personnel/:id`

Get detailed information about a specific personnel.

**URL Parameters:**
- `id` (UUID, required): Personnel user ID

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "navyServiceNumber": "NN123456",
    "personnelId": "NP7X4K2M",
    "fullName": "John Doe",
    "email": "john.doe@navy.mil.ng",
    "rank": "Petty Officer",
    "unitDepartment": "Naval Operations",
    "serviceCategory": "Active Duty",
    "isActive": true,
    "createdAt": "2024-01-10T08:00:00Z",
    "lastLoginAt": "2024-12-07T10:30:00Z"
  }
}
```

---

### 4. Update Personnel

**PATCH** `/admin/personnel/:id`

Update personnel information including Navy Service Number and Personnel ID.

**URL Parameters:**
- `id` (UUID, required): Personnel user ID

**Request Body** (all fields optional):

```json
{
  "navyServiceNumber": "NN654321",
  "personnelId": "NP9Y5Z3X",
  "fullName": "John Updated Doe",
  "email": "john.updated@navy.mil.ng",
  "rank": "Chief Petty Officer",
  "unitDepartment": "Engineering",
  "serviceCategory": "Active Duty",
  "isActive": true
}
```

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "navyServiceNumber": "NN654321",
    "personnelId": "NP9Y5Z3X",
    "fullName": "John Updated Doe",
    // ... other fields
  }
}
```

---

### 5. Get All Moderators

**GET** `/admin/moderators`

Get paginated list of all moderators.

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 20)

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "navyServiceNumber": "MOD001",
        "personnelId": "NP8M3L5K",
        "fullName": "Jane Moderator",
        "rank": "Lieutenant",
        "isActive": true,
        "createdAt": "2024-01-05T08:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 12,
      "totalPages": 1
    }
  }
}
```

---

### 6. Get Moderator by ID

**GET** `/admin/moderators/:id`

Get detailed information about a specific moderator including assigned courses.

**URL Parameters:**
- `id` (UUID, required): Moderator user ID

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "navyServiceNumber": "MOD001",
    "personnelId": "NP8M3L5K",
    "fullName": "Jane Moderator",
    "rank": "Lieutenant",
    "isActive": true,
    "createdAt": "2024-01-05T08:00:00Z",
    "assignedCourses": [
      {
        "courseId": "456e7890-e89b-12d3-a456-426614174000",
        "courseCode": "NAV-101",
        "courseTitle": "Basic Navigation",
        "assignedAt": "2024-01-10T08:00:00Z"
      }
    ]
  }
}
```

---

### 7. Get All Courses

**GET** `/admin/courses`

Get paginated list of all courses.

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 20)
- `search` (string, optional): Search by title or course code

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "courseCode": "NAV-101",
        "title": "Basic Navigation",
        "description": "Introduction to naval navigation",
        "status": "ACTIVE",
        "createdAt": "2024-01-01T08:00:00Z",
        "creator": {
          "fullName": "Admin User"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3
    }
  }
}
```

---

### 8. Get Course by ID

**GET** `/admin/courses/:id`

Get detailed information about a specific course.

**URL Parameters:**
- `id` (UUID, required): Course ID

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "courseCode": "NAV-101",
    "title": "Basic Navigation",
    "description": "Introduction to naval navigation principles",
    "status": "ACTIVE",
    "createdAt": "2024-01-01T08:00:00Z",
    "statistics": {
      "enrolledCount": 25,
      "completedCount": 15
    },
    "moderators": [
      {
        "moderatorId": "456e7890-e89b-12d3-a456-426614174000",
        "fullName": "Jane Moderator",
        "assignedAt": "2024-01-10T08:00:00Z"
      }
    ]
  }
}
```

---

### 9. Create Course

**POST** `/admin/courses`

Create a new training course.

**Request Body:**

```json
{
  "courseCode": "NAV-102",
  "title": "Advanced Navigation",
  "description": "Advanced naval navigation techniques",
  "status": "ACTIVE"
}
```

**Response: 201 Created**

```json
{
  "success": true,
  "data": {
    "id": "789e0123-e89b-12d3-a456-426614174000",
    "courseCode": "NAV-102",
    "title": "Advanced Navigation",
    "description": "Advanced naval navigation techniques",
    "status": "ACTIVE",
    "createdAt": "2024-12-07T10:30:00Z"
  }
}
```

---

### 10. Update Course

**PATCH** `/admin/courses/:id`

Update course information.

**URL Parameters:**
- `id` (UUID, required): Course ID

**Request Body** (all fields optional):

```json
{
  "title": "Advanced Navigation - Updated",
  "description": "Updated description",
  "status": "INACTIVE"
}
```

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "id": "789e0123-e89b-12d3-a456-426614174000",
    "courseCode": "NAV-102",
    "title": "Advanced Navigation - Updated",
    "description": "Updated description",
    "status": "INACTIVE"
  }
}
```

---

### 11. Assign Moderator to Course

**POST** `/admin/courses/:courseId/moderators`

Assign a moderator to manage a specific course.

**URL Parameters:**
- `courseId` (UUID, required): Course ID

**Request Body:**

```json
{
  "moderatorId": "456e7890-e89b-12d3-a456-426614174000"
}
```

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "message": "Moderator assigned successfully"
  }
}
```

---

### 12. Remove Moderator from Course

**DELETE** `/admin/courses/:courseId/moderators/:moderatorId`

Remove a moderator assignment from a course.

**URL Parameters:**
- `courseId` (UUID, required): Course ID
- `moderatorId` (UUID, required): Moderator user ID

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "message": "Moderator removed successfully"
  }
}
```

---

### 13. Get Course Completion Roster

**GET** `/admin/courses/:courseId/completions`

Get paginated list of all personnel enrolled in a course with completion status.

**URL Parameters:**
- `courseId` (UUID, required): Course ID

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 20)

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "serialNumber": 1,
        "fullName": "John Doe",
        "navyServiceNumber": "NN123456",
        "status": "COMPLETED",
        "completedAt": "2024-02-20T14:45:00Z",
        "certificateAvailable": true
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 25,
      "totalPages": 2
    }
  }
}
```

---

### 14. Get Audit Logs

**GET** `/admin/audit-logs`

Get paginated list of system audit logs.

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Items per page (default: 20)

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "action": "DOCUMENT_UPLOADED",
        "resourceType": "DOCUMENT",
        "resourceId": "456e7890-e89b-12d3-a456-426614174000",
        "ipAddress": "192.168.1.100",
        "createdAt": "2024-12-07T10:25:00Z",
        "user": {
          "fullName": "Jane Moderator"
        },
        "details": {
          "filename": "certificate.pdf"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5000,
      "totalPages": 250
    }
  }
}
```

---

## Documents Endpoints

### 1. Upload Document

**POST** `/documents`

Upload a certificate or supporting document for a personnel.

**Required Role**: `MODERATOR` (assigned courses only) or `SUPER_ADMIN`

**Content-Type**: `multipart/form-data`

**Form Data:**
- `file` (file, required): File to upload (PDF, JPEG, PNG, DOC, DOCX)
- `personnelId` (UUID, required): Personnel user ID
- `courseId` (UUID, required): Course ID
- `documentType` (enum, required): `CERTIFICATE` or `SUPPORTING_DOCUMENT`

**File Restrictions:**
- Max size: 10MB
- Allowed types: PDF, JPEG, PNG, DOC, DOCX

**Response: 201 Created**

```json
{
  "success": true,
  "data": {
    "message": "Document uploaded successfully",
    "document": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "filename": "certificate_basic_nav.pdf",
      "fileSize": 524288,
      "documentType": "CERTIFICATE",
      "uploadedAt": "2024-12-07T10:30:00Z"
    }
  }
}
```

---

### 2. Download Document

**GET** `/documents/:documentId/download`

Download a certificate or document.

**Access Control:**
- Personnel: Can download own documents only
- Moderators: Can download documents for assigned courses
- Super Admin: Can download all documents

**URL Parameters:**
- `documentId` (UUID, required): Document ID

**Response: 200 OK**

Returns file with appropriate headers:
- `Content-Type`: File MIME type
- `Content-Disposition`: `attachment; filename="certificate.pdf"`

---

### 3. Delete Document

**DELETE** `/documents/:documentId`

Delete a document from the system.

**Required Role**: `SUPER_ADMIN` only

**URL Parameters:**
- `documentId` (UUID, required): Document ID

**Response: 200 OK**

```json
{
  "success": true,
  "data": {
    "message": "Document deleted successfully"
  }
}
```

---

## Appendix

### User Roles

| Role | Description |
|------|-------------|
| `PERSONNEL` | Regular naval personnel - can view own courses and certificates |
| `MODERATOR` | Training coordinators - can manage assigned courses and upload certificates |
| `SUPER_ADMIN` | System administrators - full access to all system features |

### Enrollment Status

| Status | Description |
|--------|-------------|
| `ENROLLED` | Personnel enrolled but not started |
| `IN_PROGRESS` | Currently taking the course |
| `COMPLETED` | Course completed |

### Course Status

| Status | Description |
|--------|-------------|
| `ACTIVE` | Course is available for enrollment |
| `INACTIVE` | Course is not available |

### Document Types

| Type | Description |
|------|-------------|
| `CERTIFICATE` | Official course completion certificate |
| `SUPPORTING_DOCUMENT` | Additional supporting documents |

### Audit Actions

Common audit actions logged in the system:
- `LOGIN`, `LOGOUT`, `REGISTER`
- `USER_CREATED`, `USER_UPDATED`, `USER_DEACTIVATED`
- `COURSE_CREATED`, `COURSE_UPDATED`, `COURSE_DELETED`
- `DOCUMENT_UPLOADED`, `DOCUMENT_DOWNLOADED`, `DOCUMENT_DELETED`
- `MODERATOR_ASSIGNED`, `MODERATOR_REMOVED`

---

## Support

For technical support or bug reports, contact the development team.

---

**Nigerian Navy Training Management System**  
API Documentation v1.0  
Last Updated: December 7, 2026
