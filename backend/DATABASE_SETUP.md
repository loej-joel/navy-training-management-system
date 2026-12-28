# Database Setup Guide

## PostgreSQL Installation (Windows)

### 1. Download PostgreSQL
Visit https://www.postgresql.org/download/windows/ and download PostgreSQL 14 or higher.

### 2. Install PostgreSQL
Run the installer and follow these steps:
- Choose installation directory (default is fine)
- Select components: PostgreSQL Server, pgAdmin 4, Command Line Tools
- Choose data directory (default is fine)
- **Set a secure password for the postgres superuser** (Remember this!)
- Port: 5432 (default)
- Locale: Default
- Complete the installation

### 3. Verify Installation
Open Command Prompt and run:
```bash
psql --version
```

You should see something like: `psql (PostgreSQL) 14.x`

## Database Creation

### Option 1: Using pgAdmin (GUI)

1. Open pgAdmin 4
2. Connect to PostgreSQL server (use the password you set during installation)
3. Right-click on "Databases" → "Create" → "Database..."
4. Database name: `navy_training_db`
5. Owner: postgres
6. Click "Save"

### Option 2: Using Command Line (psql)

```bash
# Login to PostgreSQL
psql -U postgres

# Enter your postgres password when prompted

# Create database
CREATE DATABASE navy_training_db;

# Create dedicated user (optional but recommended)
CREATE USER navy_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE navy_training_db TO navy_user;

# Exit psql
\q
```

## Backend Configuration

### 1. Create .env file
In the `backend` folder, copy `.env.example` to `.env`:

```bash
copy .env.example .env
```

### 2. Update .env with your database credentials

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
# Or use: navy_user (if you created a dedicated user)
DB_PASSWORD=your_actual_postgres_password
DB_DATABASE=navy_training_db
DB_SYNCHRONIZE=false
DB_LOGGING=true

# IMPORTANT: Change these JWT secrets!
JWT_SECRET=GenerateASecureRandomString123456789
JWT_REFRESH_SECRET=AnotherSecureRandomString987654321

# Default Admin Account (will be created on first run)
ADMIN_NAVY_NUMBER=ADMIN001
ADMIN_PASSWORD=ChangeThisPassword123!
ADMIN_FULL_NAME=System Administrator
```

### 3. Install dependencies

```bash
npm install
```

### 4. Run database migrations

```bash
npm run migration:run
```

This will create all the necessary tables (users, courses, enrollments, documents, audit_logs, etc.)

### 5. Start the application

```bash
npm run start:dev
```

On first startup, the system will automatically create the default Super Admin account.

## Default Admin Account

After running the application for the first time:

- **Navy Service Number**: ADMIN001
- **Personnel ID**: (auto-generated, check console logs)
- **Password**: ChangeThisPassword123!

**⚠️ SECURITY WARNING**: Change this password immediately after first login!

## Verification

### 1. Check if tables were created

Using psql:
```bash
psql -U postgres -d navy_training_db

# List all tables
\dt

# You should see:
# - users
# - courses
# - course_enrollments
# - course_moderators
# - documents
# - audit_logs
# - refresh_tokens
```

### 2. Check if admin was created

```sql
SELECT navy_service_number, personnel_id, full_name, role 
FROM users 
WHERE role = 'SUPER_ADMIN';
```

### 3. Test the API
Visit http://localhost:3000/api/docs to see the Swagger documentation.

## Troubleshooting

### "password authentication failed for user"
- Double-check the password in your `.env` file
- Make sure you're using the correct username (postgres or navy_user)

### "database does not exist"
- Run the database creation commands again
- Verify the database name matches in `.env`

### "relation does not exist"
- Migrations haven't run successfully
- Run: `npm run migration:run`

### Port 5432 already in use
- Another PostgreSQL instance is running
- Change the port in `.env` or stop the other instance

### Cannot connect to database
- Ensure PostgreSQL service is running:
  - Open Services (services.msc)
  - Find "postgresql-x64-14" service
  - Start it if stopped

## Common PostgreSQL Commands

```bash
# Login to PostgreSQL
psql -U postgres

# List all databases
\l

# Connect to a database
\c navy_training_db

# List all tables
\dt

# Describe a table structure
\d users

# Show all users
SELECT * FROM users;

# Exit psql
\q
```

## Resetting the Database (Development Only)

**⚠️ WARNING: This will delete ALL data!**

```bash
# Login to PostgreSQL
psql -U postgres

# Drop and recreate database
DROP DATABASE navy_training_db;
CREATE DATABASE navy_training_db;
GRANT ALL PRIVILEGES ON DATABASE navy_training_db TO navy_user;
\q

# Run migrations again
npm run migration:run

# Start the app (will recreate admin)
npm run start:dev
```

## Production Setup

For production deployment:

1. **Use a dedicated database user** (not postgres superuser)
2. **Set strong passwords** for database and admin account
3. **Enable SSL/TLS** for database connections
4. **Set up regular backups**
5. **Set `DB_SYNCHRONIZE=false`** in production (always use migrations)
6. **Set `DB_LOGGING=false`** in production
7. **Use environment-specific secrets** for JWT tokens

## Backup and Restore

### Backup
```bash
pg_dump -U postgres navy_training_db > backup.sql
```

### Restore
```bash
psql -U postgres navy_training_db < backup.sql
```

---

**Nigerian Navy Training Management System**  
Database Setup Guide v1.0
