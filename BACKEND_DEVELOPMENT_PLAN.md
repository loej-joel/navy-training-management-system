# Nigerian Navy Training Management System - Backend Development Plan

## Project Role
**Backend Developer** - Building secure REST API to serve the frontend application

## Frontend PRD Requirements Summary

### Authentication Endpoints Required
- `POST /api/v1/auth/login` - Authenticate user and return role
- `POST /api/v1/auth/register` - Register new personnel (generates Personnel ID)
- `POST /api/v1/auth/logout` - Invalidate session/token

### Personnel Dashboard Endpoints
- `GET /api/v1/personnel/me/dashboard` - Overview statistics
- `GET /api/v1/personnel/me/courses` - User's courses
- `GET /api/v1/personnel/me/certificates` - User's certificates
- `GET /api/v1/documents/:documentId/download` - Download certificate/document

### Moderator Dashboard Endpoints
- `GET /api/v1/moderator/dashboard` - Moderator overview
- `GET /api/v1/moderator/courses` - Only assigned courses
- `GET /api/v1/moderator/courses/:courseId/personnel` - Personnel in assigned course
- `GET /api/v1/personnel/search` - Search personnel for certificate upload
- `POST /api/v1/documents` - Upload certificate/document

### Super Admin Endpoints
- `GET /api/v1/admin/dashboard` - System-wide statistics
- `GET /api/v1/admin/personnel` - All personnel with search/filter
- `GET /api/v1/admin/moderators` - All moderators
- `GET /api/v1/admin/courses` - All courses
- `POST /api/v1/admin/courses` - Create new course
- `PATCH /api/v1/admin/courses/:courseId` - Update course
- `POST /api/v1/admin/courses/:courseId/moderators` - Assign moderator to course
- `GET /api/v1/admin/courses/:courseId/completions` - Course completion roster
- `GET /api/v1/admin/audit-logs` - System audit logs

---

## Critical Technical Decisions Needed

### 1. Technology Stack

#### Backend Framework Options:
**Option A: Node.js + Express**
- ✅ Fast development
- ✅ Large ecosystem (npm)
- ✅ Good for real-time features
- ✅ JavaScript full-stack team synergy
- ⚠️ Less structured than other options

**Option B: Node.js + NestJS**
- ✅ TypeScript-first (type safety)
- ✅ Built-in architecture (similar to Spring Boot)
- ✅ Excellent for large enterprise applications
- ✅ Built-in validation, security, documentation
- ✅ Dependency injection
- ⚠️ Steeper learning curve

**Option C: Python + FastAPI**
- ✅ Modern, high performance
- ✅ Automatic API documentation
- ✅ Type hints and validation
- ✅ Great for data processing/ML (future AI features)
- ⚠️ Smaller ecosystem than Node.js

**Option D: Python + Django REST Framework**
- ✅ Mature, battle-tested
- ✅ Built-in admin panel
- ✅ Excellent ORM
- ✅ Strong security defaults
- ⚠️ More opinionated, heavier

**Option E: PHP + Laravel**
- ✅ Mature ecosystem
- ✅ Excellent ORM (Eloquent)
- ✅ Built-in authentication
- ✅ Good for traditional web apps
- ⚠️ Less modern than others

**Option F: Java + Spring Boot**
- ✅ Enterprise-grade
- ✅ Excellent for large-scale systems
- ✅ Strong typing
- ✅ Mature security features
- ⚠️ Verbose, slower development

**Option G: .NET Core + ASP.NET**
- ✅ Enterprise-grade
- ✅ Excellent performance
- ✅ Strong typing (C#)
- ✅ Microsoft ecosystem integration
- ⚠️ Windows-centric (though cross-platform)

**MY RECOMMENDATION: Node.js + NestJS**
- Best balance of modern features, enterprise architecture, and development speed
- TypeScript provides type safety critical for military systems
- Built-in security, validation, and documentation
- Excellent for teams that may grow

---

### 2. Database Selection

#### Options:
**Option A: PostgreSQL** ⭐ RECOMMENDED
- ✅ Open source, battle-tested
- ✅ ACID compliant (critical for military data)
- ✅ Excellent for complex queries and reporting
- ✅ Strong data integrity
- ✅ Supports JSON for flexible data
- ✅ Advanced security features
- ✅ Excellent for audit logging

**Option B: MySQL/MariaDB**
- ✅ Popular, well-documented
- ✅ Good performance
- ⚠️ Less advanced features than PostgreSQL
- ⚠️ Weaker for complex queries

**Option C: Microsoft SQL Server**
- ✅ Enterprise-grade
- ✅ Excellent Windows integration
- ✅ Strong security
- ⚠️ Licensing costs
- ⚠️ Less portable

**Option D: MongoDB**
- ✅ Flexible schema
- ✅ Good for rapid development
- ⚠️ Not recommended for financial/military critical data
- ⚠️ Eventual consistency issues
- ⚠️ Weaker data integrity

---

### 3. Authentication Strategy

#### Options:
**Option A: JWT (JSON Web Tokens)** ⭐ RECOMMENDED
- ✅ Stateless (scales well)
- ✅ Works great with modern frontends
- ✅ Can include role in token
- ✅ Works with mobile apps
- ⚠️ Needs refresh token strategy

**Option B: Session-based (cookies)**
- ✅ Traditional, well-understood
- ✅ Server controls sessions
- ⚠️ Requires session storage
- ⚠️ Less scalable
- ⚠️ CSRF protection needed

**Option C: OAuth2 / OpenID Connect**
- ✅ Industry standard
- ✅ Works with SSO
- ⚠️ Complex to implement
- ⚠️ Overkill if no external providers

**MY RECOMMENDATION: JWT with Refresh Tokens**
- Access token (short-lived: 15-30 minutes)
- Refresh token (longer-lived: 7 days)
- Stored securely (httpOnly cookies or secure storage)

---

### 4. File Storage Strategy

#### For Certificates and Documents:

**Option A: Local File System**
- ✅ Simple, no extra costs
- ✅ Fast access
- ⚠️ Backup complexity
- ⚠️ Scaling issues
- ⚠️ Not recommended for production

**Option B: Cloud Storage (AWS S3, Azure Blob, Google Cloud Storage)**
- ✅ Scalable, reliable
- ✅ Built-in redundancy
- ✅ CDN integration
- ✅ Versioning support
- ⚠️ Ongoing costs
- ⚠️ Requires internet access

**Option C: Self-hosted Object Storage (MinIO)**
- ✅ S3-compatible
- ✅ Self-hosted (data sovereignty)
- ✅ No vendor lock-in
- ✅ Cost-effective
- ⚠️ Requires maintenance

**Option D: Hybrid (Database for metadata, storage for files)**
- ✅ Best practice approach
- ✅ Fast queries
- ✅ Flexible storage backend
- Database stores: filename, path, size, upload date, uploader
- Storage system stores: actual file bytes

**MY RECOMMENDATION: Hybrid Approach**
- Database: File metadata and access control
- Initial: Local storage with backup strategy
- Future migration path: MinIO or cloud storage

---

### 5. Security Implementation

#### Required Security Features:

**A. Password Hashing**
- Use bcrypt (industry standard)
- Minimum 12 rounds
- Never store plaintext passwords

**B. Multi-Factor Authentication (MFA)**
- TOTP (Time-based One-Time Password)
- Libraries: speakeasy (Node.js), pyotp (Python)
- QR code generation for authenticator apps
- Backup codes for account recovery

**C. Rate Limiting**
- Login attempts: 5 attempts per 15 minutes
- API requests: 100 requests per minute per user
- Use Redis for distributed rate limiting

**D. Input Validation**
- Validate all inputs server-side
- Sanitize data before database operations
- Prevent SQL injection (use parameterized queries/ORM)
- Prevent XSS attacks

**E. Authorization Middleware**
- Verify JWT token on protected routes
- Check user role matches required permission
- Verify resource ownership (e.g., personnel can only access their own data)

**F. Audit Logging**
- Log all authentication attempts
- Log all data modifications
- Log certificate uploads/downloads
- Store: user ID, action, timestamp, IP address, user agent

---

### 6. Database Schema Design

#### Core Tables Required:

**users**
- id (UUID, primary key)
- navy_service_number (unique, indexed)
- personnel_id (auto-generated, unique)
- full_name
- password_hash
- email
- rank
- unit_department
- service_category
- role (PERSONNEL, MODERATOR, SUPER_ADMIN)
- is_active
- mfa_enabled
- mfa_secret
- created_at
- updated_at
- last_login_at

**courses**
- id (UUID, primary key)
- course_code (unique)
- title
- description
- status (ACTIVE, INACTIVE)
- created_by (foreign key to users)
- created_at
- updated_at

**course_moderators** (join table)
- id (UUID, primary key)
- course_id (foreign key to courses)
- moderator_id (foreign key to users)
- assigned_at
- assigned_by (foreign key to users)

**course_enrollments**
- id (UUID, primary key)
- course_id (foreign key to courses)
- personnel_id (foreign key to users)
- status (ENROLLED, IN_PROGRESS, COMPLETED)
- enrolled_at
- completed_at

**documents** (certificates and supporting files)
- id (UUID, primary key)
- personnel_id (foreign key to users)
- course_id (foreign key to courses)
- document_type (CERTIFICATE, SUPPORTING_DOCUMENT)
- filename
- file_path
- file_size
- mime_type
- uploaded_by (foreign key to users)
- uploaded_at

**audit_logs**
- id (UUID, primary key)
- user_id (foreign key to users, nullable)
- action (LOGIN, LOGOUT, COURSE_CREATED, CERTIFICATE_UPLOADED, etc.)
- resource_type (USER, COURSE, DOCUMENT, etc.)
- resource_id (UUID, nullable)
- ip_address
- user_agent
- details (JSON)
- created_at

**refresh_tokens**
- id (UUID, primary key)
- user_id (foreign key to users)
- token_hash
- expires_at
- created_at

---

## Implementation Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Project setup and structure
- [ ] Database setup and migrations
- [ ] Authentication system (login, register, JWT)
- [ ] Role-based authorization middleware
- [ ] Input validation framework
- [ ] Error handling framework
- [ ] API documentation setup (Swagger/OpenAPI)

### Phase 2: Personnel Features (Week 3)
- [ ] Personnel dashboard endpoint
- [ ] Personnel courses endpoint
- [ ] Personnel certificates endpoint
- [ ] Document download endpoint
- [ ] Personnel profile management

### Phase 3: Moderator Features (Week 4)
- [ ] Moderator dashboard endpoint
- [ ] Assigned courses endpoint
- [ ] Personnel search endpoint
- [ ] Certificate upload endpoint
- [ ] Moderator-specific authorization checks

### Phase 4: Admin Features (Week 5-6)
- [ ] Admin dashboard endpoint
- [ ] Personnel management endpoints
- [ ] Course management endpoints (CRUD)
- [ ] Moderator management endpoints
- [ ] Course assignment endpoints
- [ ] Course completion roster endpoint
- [ ] Audit log endpoint

### Phase 5: Security Hardening (Week 7)
- [ ] MFA implementation
- [ ] Rate limiting
- [ ] Advanced audit logging
- [ ] Security headers
- [ ] Input sanitization review
- [ ] Penetration testing prep

### Phase 6: Testing & Documentation (Week 8)
- [ ] Unit tests
- [ ] Integration tests
- [ ] API documentation completion
- [ ] Deployment guide
- [ ] Security audit
- [ ] Performance optimization

---

## Development Environment Requirements

### Required Software:
- Node.js v18+ or Python 3.10+ (depending on choice)
- PostgreSQL 14+
- Redis 6+ (for rate limiting and caching)
- Git
- Postman or Insomnia (API testing)
- Docker (optional, for containerization)

### Development Tools:
- Code editor (VS Code recommended)
- Database client (DBeaver, pgAdmin, or DataGrip)
- API documentation (Swagger UI)

---

## API Response Standards

### Success Response Format:
```json
{
  "success": true,
  "data": {
    // actual response data
  },
  "message": "Operation successful"
}
```

### Error Response Format:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [] // validation errors, if any
  }
}
```

### Pagination Format:
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

---

## Security Checklist

- [ ] Never expose internal IDs in error messages
- [ ] Always validate user permissions before data access
- [ ] Log all security-relevant events
- [ ] Use HTTPS in production
- [ ] Implement CORS properly
- [ ] Sanitize all user inputs
- [ ] Use parameterized queries (prevent SQL injection)
- [ ] Rate limit all endpoints
- [ ] Implement request size limits
- [ ] Validate file uploads (type, size, content)
- [ ] Never return sensitive data in error messages
- [ ] Implement proper session management
- [ ] Use security headers (helmet.js or equivalent)

---

## Questions for Client

Before starting implementation, I need answers to:

1. **Technology Stack Preference**
   - Which backend framework? (Recommendation: NestJS)
   - Confirm PostgreSQL for database?

2. **Hosting Environment**
   - On-premise servers or cloud?
   - Windows Server or Linux?
   - Docker deployment acceptable?

3. **Initial Scale**
   - Expected number of users at launch?
   - Expected number of courses at launch?
   - Peak concurrent users estimate?

4. **Navy Service Number Format**
   - What's the format? (e.g., N12345, NN/2024/12345)
   - Any validation rules?
   - Length and character restrictions?

5. **Personnel ID Generation**
   - Preferred format? (e.g., PERS-00001, NP-2024-00001)
   - Sequential or UUID-based?
   - Should it include year or other metadata?

6. **Certificate Requirements**
   - What file formats? (PDF only or others?)
   - Maximum file size?
   - Should backend generate certificates or only store uploaded ones?

7. **MFA Requirement**
   - Required for all users or only admins?
   - SMS, email, or authenticator app?

8. **Email Integration**
   - Need to send emails (password reset, notifications)?
   - Have SMTP server credentials?

9. **Existing Systems Integration**
   - Any existing HR systems to integrate with?
   - Any existing authentication systems (LDAP, Active Directory)?

10. **Timeline**
    - When do you need MVP ready?
    - What's the go-live date?

---

**Document Version**: 1.0  
**Last Updated**: December 7, 2026  
**Status**: Awaiting Technical Decisions
