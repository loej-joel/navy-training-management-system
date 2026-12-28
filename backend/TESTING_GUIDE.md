# Backend API Testing Guide

## Prerequisites

Before testing, ensure you have:
- ✅ Node.js v18+ installed
- ✅ PostgreSQL 14+ installed and running
- ✅ A PostgreSQL database created (`navy_training_db`)

---

## Step 1: Install Dependencies

Open PowerShell in the `backend` folder and run:

```powershell
cd f:\joel\navy-training-management-system\backend
npm install
```

This will install all required packages (NestJS, TypeORM, PostgreSQL driver, JWT, bcrypt, etc.)

**Expected output:** Should see packages being installed without errors.

---

## Step 2: Configure Environment Variables

1. Create a `.env` file by copying `.env.example`:

```powershell
copy .env.example .env
```

2. Edit `.env` with your actual database credentials:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=YOUR_ACTUAL_PASSWORD_HERE
DB_DATABASE=navy_training_db

# JWT Secrets (CHANGE THESE!)
JWT_SECRET=MySecretKey123456789!
JWT_REFRESH_SECRET=MyRefreshSecret987654321!

# Admin Account
ADMIN_NAVY_NUMBER=ADMIN001
ADMIN_PASSWORD=ChangeThisPassword123!
ADMIN_FULL_NAME=System Administrator
```

---

## Step 3: Setup PostgreSQL Database

### Option A: Using pgAdmin (GUI)

1. Open pgAdmin
2. Right-click "Databases" → "Create" → "Database"
3. Name: `navy_training_db`
4. Click "Save"

### Option B: Using psql (Command Line)

```powershell
# Login to PostgreSQL
psql -U postgres

# Enter your password when prompted, then run:
CREATE DATABASE navy_training_db;
\q
```

---

## Step 4: Run Database Migrations

This creates all the tables (users, courses, enrollments, documents, etc.):

```powershell
npm run migration:run
```

**Expected output:**
```
Migration InitialSchema1701000000000 has been executed successfully.
```

**If you get an error**, check:
- Is PostgreSQL running?
- Are database credentials in `.env` correct?
- Does the database `navy_training_db` exist?

---

## Step 5: Start the Development Server

```powershell
npm run start:dev
```

**Expected output:**
```
╔═══════════════════════════════════════════════════════════╗
║  🚢 Nigerian Navy Training Management System API         ║
╠═══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:3000                ║
║  API Endpoint: http://localhost:3000/api/v1              ║
║  API Documentation: http://localhost:3000/api/docs       ║
╚═══════════════════════════════════════════════════════════╝

✅ Default Super Admin account created successfully
   Navy Service Number: ADMIN001
   Personnel ID: NP7X4K2M (will be different for you)
   ⚠️  IMPORTANT: Change the default password immediately!
```

**Server is now running!** Keep this terminal window open.

---

## Step 6: Access the API Documentation

Open your browser and visit:

**http://localhost:3000/api/docs**

You should see the **Swagger UI** with all API endpoints organized by tags:
- 🔐 Authentication
- 👤 Personnel
- 👨‍🏫 Moderator
- 👑 Admin (when we build it)

---

## Step 7: Test the API Endpoints

### Method 1: Using Swagger UI (Easiest)

1. Open **http://localhost:3000/api/docs**
2. Click on any endpoint to expand it
3. Click "Try it out"
4. Fill in the parameters
5. Click "Execute"

### Method 2: Using Postman

Download Postman: https://www.postman.com/downloads/

### Method 3: Using PowerShell (curl)

We'll use this method below! 👇

---

## 🧪 Test Cases

### Test 1: Register a New Personnel Account

```powershell
curl -X POST http://localhost:3000/api/v1/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "fullName": "Test Personnel",
    "navyServiceNumber": "NN123456",
    "password": "TestPass123!",
    "confirmPassword": "TestPass123!",
    "email": "test@navy.mil.ng",
    "rank": "Petty Officer",
    "unitDepartment": "Naval Operations"
  }'
```

**Expected response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "userId": "...",
      "navyServiceNumber": "NN123456",
      "personnelId": "NP7X4K2M",
      "fullName": "Test Personnel",
      "email": "test@navy.mil.ng",
      "rank": "Petty Officer",
      "role": "PERSONNEL"
    }
  }
}
```

**Save the `accessToken` for next tests!**

---

### Test 2: Login as Super Admin

```powershell
curl -X POST http://localhost:3000/api/v1/auth/login `
  -H "Content-Type: application/json" `
  -d '{
    "navyServiceNumber": "ADMIN001",
    "password": "ChangeThisPassword123!"
  }'
```

**Expected response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "userId": "...",
      "navyServiceNumber": "ADMIN001",
      "personnelId": "NP7X4K2M",
      "fullName": "System Administrator",
      "role": "SUPER_ADMIN"
    }
  }
}
```

**Copy the `accessToken` - you'll need it for authenticated requests!**

---

### Test 3: Get Personnel Dashboard (Requires Auth)

Replace `YOUR_TOKEN_HERE` with the token from Test 1:

```powershell
curl -X GET http://localhost:3000/api/v1/personnel/me/dashboard `
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected response:**
```json
{
  "success": true,
  "data": {
    "totalAvailableCourses": 0,
    "coursesCompleted": 0,
    "coursesRemaining": 0,
    "completionPercentage": 0,
    "personnel": {
      "navyServiceNumber": "NN123456",
      "personnelId": "NP7X4K2M",
      "fullName": "Test Personnel",
      "rank": "Petty Officer",
      "unitDepartment": "Naval Operations"
    }
  }
}
```

---

### Test 4: Get Personnel Courses

```powershell
curl -X GET http://localhost:3000/api/v1/personnel/me/courses `
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected response:**
```json
{
  "success": true,
  "data": []
}
```

(Empty array because no courses exist yet)

---

### Test 5: Get Personnel Certificates

```powershell
curl -X GET http://localhost:3000/api/v1/personnel/me/certificates `
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected response:**
```json
{
  "success": true,
  "data": []
}
```

---

### Test 6: Try Accessing Moderator Endpoint (Should Fail)

Using the PERSONNEL token, try accessing a moderator endpoint:

```powershell
curl -X GET http://localhost:3000/api/v1/moderator/dashboard `
  -H "Authorization: Bearer YOUR_PERSONNEL_TOKEN"
```

**Expected response:**
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Access denied. Required roles: MODERATOR"
  }
}
```

✅ **This is correct!** Role-based access control is working.

---

### Test 7: Logout

```powershell
curl -X POST http://localhost:3000/api/v1/auth/logout `
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected response:**
```json
{
  "success": true,
  "data": {
    "message": "Logout successful"
  }
}
```

---

### Test 8: Refresh Token

Using the refresh token from login:

```powershell
curl -X POST http://localhost:3000/api/v1/auth/refresh `
  -H "Content-Type: application/json" `
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN_HERE"
  }'
```

**Expected response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "NEW_ACCESS_TOKEN_HERE"
  }
}
```

---

## 🔍 Verify Database Data

You can check if data is being saved correctly:

```powershell
psql -U postgres -d navy_training_db

# View all users
SELECT navy_service_number, personnel_id, full_name, role FROM users;

# View audit logs
SELECT action, created_at, ip_address FROM audit_logs ORDER BY created_at DESC LIMIT 10;

# Exit
\q
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "Cannot connect to database"

**Solution:**
- Check if PostgreSQL is running: Open Services (services.msc), find "postgresql-x64-14", ensure it's Started
- Verify credentials in `.env`
- Ensure database exists: `psql -U postgres -l`

### Issue 2: "Migration failed"

**Solution:**
- Drop and recreate database:
```sql
psql -U postgres
DROP DATABASE navy_training_db;
CREATE DATABASE navy_training_db;
\q
```
- Run migration again: `npm run migration:run`

### Issue 3: "Port 3000 already in use"

**Solution:**
- Change port in `.env`: `PORT=3001`
- Or kill the process using port 3000

### Issue 4: "JWT token expired"

**Solution:**
- Login again to get a new token
- Access tokens expire after 30 minutes (configurable)

### Issue 5: "Cannot find module"

**Solution:**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

---

## 📊 Expected Database Structure

After running migrations, you should have these tables:

```
navy_training_db
├── users                    (personnel, moderators, admins)
├── courses                  (training courses)
├── course_enrollments       (who's enrolled in what)
├── course_moderators        (course assignments)
├── documents                (certificates and files)
├── audit_logs               (all system activities)
└── refresh_tokens           (JWT refresh tokens)
```

---

## 🎯 Success Checklist

After testing, you should have confirmed:

- ✅ Server starts without errors
- ✅ Swagger documentation accessible
- ✅ Default admin account created
- ✅ Can register new personnel
- ✅ Can login (personnel and admin)
- ✅ Can access dashboard with valid token
- ✅ Cannot access endpoints without token (401 error)
- ✅ Cannot access wrong role endpoints (403 error)
- ✅ Can logout successfully
- ✅ Can refresh tokens
- ✅ Database has proper data
- ✅ Audit logs are being created

---

## 📝 Notes

1. **Access tokens expire in 30 minutes** - You'll need to login again or use refresh token
2. **Refresh tokens expire in 7 days** - After that, login again
3. **All passwords are hashed with bcrypt** - Never stored in plaintext
4. **All auth actions are logged** - Check `audit_logs` table
5. **Personnel IDs are unique** - Auto-generated 8-character alphanumeric codes

---

## Next Steps

Once testing is successful, you can:

1. **Continue building** remaining endpoints (Tasks 7-11)
2. **Create sample data** for testing courses and enrollments
3. **Test with real frontend** integration
4. **Deploy to production** server

---

**Nigerian Navy Training Management System**  
Backend API Testing Guide v1.0

Need help? Check the main README.md or DATABASE_SETUP.md
