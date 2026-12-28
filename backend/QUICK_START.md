# Quick Start Guide - Nigerian Navy Training Management System

## ✅ Current Status

- [x] Dependencies installed (844 packages)
- [x] `.env` file created
- [ ] PostgreSQL database setup
- [ ] Database migrations run
- [ ] Application started

---

## Step 1: Setup PostgreSQL Database

### Option A: Using pgAdmin (GUI)

1. Open **pgAdmin** application
2. Connect to your PostgreSQL server
3. Right-click on **Databases** → **Create** → **Database**
4. Enter database name: `navy_training_db`
5. Click **Save**

### Option B: Using Command Line

```powershell
# Connect to PostgreSQL as superuser
psql -U postgres

# In PostgreSQL prompt, run:
CREATE DATABASE navy_training_db;
CREATE USER navy_user WITH PASSWORD 'your_secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE navy_training_db TO navy_user;

# Exit PostgreSQL
\q
```

### Option C: Using Our Script

We've detected PostgreSQL 15.19 is installed. Run:

```powershell
# From backend folder
psql -U postgres -c "CREATE DATABASE navy_training_db;"
psql -U postgres -c "CREATE USER navy_user WITH PASSWORD 'SecureNavy2024!';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE navy_training_db TO navy_user;"
```

---

## Step 2: Update .env File

Edit `backend/.env` and update these critical values:

```env
# Database - Update if you used different credentials
DB_USERNAME=navy_user
DB_PASSWORD=SecureNavy2024!
DB_DATABASE=navy_training_db

# JWT - MUST change in production
JWT_SECRET=change_this_to_a_long_random_string_32_chars_min
JWT_REFRESH_SECRET=change_this_to_another_long_random_string_32_chars

# Admin Account - First super admin user
ADMIN_NAVY_NUMBER=ADMIN001
ADMIN_PASSWORD=YourSecureAdminPass123!
ADMIN_FULL_NAME=System Administrator
```

**Generate secure JWT secrets:**
```powershell
# Generate random strings for JWT secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## Step 3: Run Database Migrations

This creates all tables (users, courses, enrollments, documents, etc.):

```powershell
npm run migration:run
```

Expected output:
```
Migration InitialSchema1701000000000 has been executed successfully.
```

---

## Step 4: (Optional) Seed Sample Data

Create test data for development:

```powershell
npm run seed
```

This creates:
- 1 Super Admin
- 2 Moderators
- 10 Personnel
- 5 Courses
- Sample enrollments and certificates

---

## Step 5: Start the Development Server

```powershell
npm run start:dev
```

Expected output:
```
[Nest] Application successfully started on http://localhost:3000
Swagger documentation available at: http://localhost:3000/api/docs
```

---

## Step 6: Test the API

### Open Swagger UI

Navigate to: **http://localhost:3000/api/docs**

This provides an interactive interface to test all endpoints.

### Quick Test with curl

```powershell
# Test health check
curl http://localhost:3000/api/v1/health

# Register a new personnel
curl -X POST http://localhost:3000/api/v1/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "fullName": "Test User",
    "navyServiceNumber": "NN999999",
    "password": "Test1234!",
    "confirmPassword": "Test1234!",
    "email": "test@navy.mil.ng",
    "rank": "Seaman",
    "unitDepartment": "Test Unit",
    "serviceCategory": "Active Duty"
  }'
```

---

## Troubleshooting

### Issue: "Connection refused" or "ECONNREFUSED"

**Solution:** PostgreSQL service is not running.

```powershell
# Check PostgreSQL service status
Get-Service -Name postgresql*

# Start PostgreSQL service
Start-Service postgresql-x64-15
```

### Issue: "Password authentication failed for user"

**Solution:** Update credentials in `.env` to match your PostgreSQL setup.

### Issue: "Port 3000 already in use"

**Solution:** Change port in `.env`:
```env
PORT=3001
```

### Issue: Migration errors

**Solution:** Reset database:
```powershell
npm run migration:revert
npm run migration:run
```

---

## Available NPM Scripts

| Command | Description |
|---------|-------------|
| `npm run start` | Start production server |
| `npm run start:dev` | Start development server with hot-reload |
| `npm run start:debug` | Start server with debugging enabled |
| `npm run build` | Build for production |
| `npm run migration:generate` | Generate new migration from entity changes |
| `npm run migration:run` | Run pending migrations |
| `npm run migration:revert` | Revert last migration |
| `npm run seed` | Seed database with sample data |
| `npm run lint` | Lint code with ESLint |
| `npm run format` | Format code with Prettier |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |

---

## Default Accounts After Seeding

### Super Admin
- Navy Number: `ADMIN001`
- Password: `ChangeThisPassword123!` (from .env)

### Moderator 1
- Navy Number: `MOD001`
- Password: `Moderator123!`

### Moderator 2
- Navy Number: `MOD002`
- Password: `Moderator123!`

### Sample Personnel
- Navy Number: `NN000001` to `NN000010`
- Password: `Personnel123!`

---

## Production Deployment Checklist

Before deploying to production:

- [ ] Change all JWT secrets to secure random strings
- [ ] Update CORS_ORIGIN to production domain
- [ ] Set NODE_ENV=production
- [ ] Disable DB_SYNCHRONIZE (keep false)
- [ ] Disable DB_LOGGING
- [ ] Use strong database password
- [ ] Setup HTTPS/SSL certificates
- [ ] Configure firewall rules
- [ ] Setup database backups
- [ ] Review and update rate limiting settings
- [ ] Change admin default password

---

## Next Steps

1. ✅ Complete database setup (above)
2. ✅ Run migrations
3. ✅ Start server
4. 📖 Read [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for endpoint details
5. 🧪 Read [TESTING_GUIDE.md](./TESTING_GUIDE.md) for testing instructions
6. 🗄️ Read [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed DB info

---

## Support

For issues or questions:
1. Check [DATABASE_SETUP.md](./DATABASE_SETUP.md)
2. Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
3. Review logs in console output
4. Contact development team

---

**Last Updated:** December 7, 2026  
**Backend Version:** 1.0.0
