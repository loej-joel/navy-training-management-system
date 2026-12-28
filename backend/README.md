# Nigerian Navy Training Management System - Backend API

A secure, scalable REST API for managing naval personnel training, courses, and certifications.

## 🚀 Features

- **Role-Based Access Control**: Three user roles (Personnel, Moderator, Super Admin)
- **JWT Authentication**: Secure token-based authentication with refresh tokens
- **Certificate Management**: Upload, store, and download training certificates
- **Audit Logging**: Comprehensive tracking of all system activities
- **Rate Limiting**: Protection against abuse and DoS attacks
- **API Documentation**: Auto-generated Swagger/OpenAPI documentation
- **Input Validation**: Automatic validation of all request data
- **PostgreSQL Database**: Reliable, ACID-compliant data storage

## 📋 Prerequisites

- Node.js v18 or higher
- PostgreSQL 14 or higher
- npm or yarn package manager

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example environment file:

```bash
copy .env.example .env
```

Edit `.env` and configure your database and JWT secrets:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=navy_user
DB_PASSWORD=your_secure_password
DB_DATABASE=navy_training_db

# JWT Secrets (CHANGE THESE!)
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this
```

### 4. Setup PostgreSQL Database

Create the database:

```bash
# Login to PostgreSQL
psql -U postgres

# Create database and user
CREATE DATABASE navy_training_db;
CREATE USER navy_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE navy_training_db TO navy_user;
\q
```

### 5. Run database migrations

```bash
npm run migration:run
```

### 6. Start the development server

```bash
npm run start:dev
```

The API will be available at:
- **API Endpoint**: http://localhost:3000/api/v1
- **API Documentation**: http://localhost:3000/api/docs

## 📚 API Documentation

Once the server is running, visit http://localhost:3000/api/docs to see the interactive Swagger documentation.

## 🔑 Default Admin Account

On first run, a default Super Admin account is created:

- **Navy Service Number**: ADMIN001
- **Password**: ChangeThisPassword123!

**⚠️ IMPORTANT**: Change this password immediately after first login!

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── auth/              # Authentication module
│   ├── users/             # User management
│   ├── courses/           # Course management
│   ├── documents/         # Document/certificate management
│   ├── personnel/         # Personnel endpoints
│   ├── moderator/         # Moderator endpoints
│   ├── admin/             # Admin endpoints
│   ├── audit/             # Audit logging
│   ├── common/            # Shared utilities
│   │   ├── decorators/    # Custom decorators
│   │   ├── guards/        # Auth & role guards
│   │   ├── filters/       # Exception filters
│   │   ├── interceptors/  # Response interceptors
│   │   ├── dto/           # Data transfer objects
│   │   └── utils/         # Helper functions
│   ├── entities/          # TypeORM entities
│   ├── config/            # Configuration files
│   └── main.ts            # Application entry point
├── uploads/               # Uploaded files storage
├── .env                   # Environment variables
└── package.json
```

## 🔐 Security Features

- **Password Hashing**: bcrypt with 12 rounds
- **JWT Tokens**: Short-lived access tokens (30 min) + refresh tokens (7 days)
- **Rate Limiting**: 100 requests per minute per user
- **Input Validation**: class-validator on all DTOs
- **SQL Injection Prevention**: TypeORM with parameterized queries
- **CORS**: Configurable cross-origin resource sharing
- **Helmet**: Security headers
- **Audit Logging**: All actions tracked with IP and timestamp

## 📡 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new personnel
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/refresh` - Refresh access token

### Personnel Dashboard
- `GET /api/v1/personnel/me/dashboard` - Get dashboard overview
- `GET /api/v1/personnel/me/courses` - Get user's courses
- `GET /api/v1/personnel/me/certificates` - Get user's certificates
- `GET /api/v1/personnel/me/profile` - Get user profile

### Moderator Dashboard
- `GET /api/v1/moderator/dashboard` - Get moderator dashboard
- `GET /api/v1/moderator/courses` - Get assigned courses only
- `GET /api/v1/moderator/courses/:courseId/personnel` - Get personnel in course
- `GET /api/v1/personnel/search` - Search personnel for certificate upload
- `POST /api/v1/documents` - Upload certificate/document

### Super Admin
- `GET /api/v1/admin/dashboard` - System-wide statistics
- `GET /api/v1/admin/personnel` - Get all personnel
- `PATCH /api/v1/admin/personnel/:id` - Update personnel (edit Navy Service Number & Personnel ID)
- `GET /api/v1/admin/moderators` - Get all moderators
- `POST /api/v1/admin/moderators` - Create moderator account
- `GET /api/v1/admin/courses` - Get all courses
- `POST /api/v1/admin/courses` - Create new course
- `PATCH /api/v1/admin/courses/:courseId` - Update course
- `POST /api/v1/admin/courses/:courseId/moderators` - Assign moderator to course
- `GET /api/v1/admin/courses/:courseId/completions` - Get course completion roster
- `GET /api/v1/admin/audit-logs` - View system audit logs

### Documents
- `GET /api/v1/documents/:documentId/download` - Download certificate/document

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 🚀 Production Deployment

### 1. Build the application

```bash
npm run build
```

### 2. Set environment to production

```env
NODE_ENV=production
DB_SYNCHRONIZE=false
DB_LOGGING=false
```

### 3. Run migrations

```bash
npm run migration:run
```

### 4. Start the production server

```bash
npm run start:prod
```

## 📝 Database Migrations

```bash
# Generate migration
npm run migration:generate -- -n MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## 🔧 Available Scripts

- `npm run start` - Start server
- `npm run start:dev` - Start with hot-reload
- `npm run start:debug` - Start with debugging
- `npm run start:prod` - Start production server
- `npm run build` - Build for production
- `npm run lint` - Lint code
- `npm run format` - Format code with Prettier
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests

## 🐛 Troubleshooting

### Database connection failed
- Ensure PostgreSQL is running
- Verify credentials in `.env`
- Check if database exists

### Port already in use
- Change `PORT` in `.env`
- Or stop the process using port 3000

### JWT token errors
- Ensure `JWT_SECRET` is set in `.env`
- Tokens expire after 30 minutes (configurable)

## 📞 Support

For issues or questions, contact the development team.

## 📄 License

This project is proprietary and confidential. Unauthorized copying or distribution is prohibited.

---

**Nigerian Navy Training Management System**  
Backend API v1.0.0
