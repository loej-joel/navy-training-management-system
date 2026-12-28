# Manual Database Setup Guide

Since automated setup requires interactive password input, please follow these manual steps:

## Option 1: Using pgAdmin (Recommended - Easiest)

1. **Open pgAdmin** application on your computer
2. **Connect** to your PostgreSQL server (usually localhost)
3. **Right-click** on "Databases" → Select **"Create"** → **"Database..."**
4. **Enter database name**: `navy_training_db`
5. Click **"Save"**
6. **Right-click** on "Login/Group Roles" → Select **"Create"** → **"Login/Group Role..."**
7. **General tab**: Enter name: `navy_user`
8. **Definition tab**: Enter password: `SecureNavy2024!`
9. **Privileges tab**: Check "Can login?"
10. Click **"Save"**
11. **Right-click** on `navy_training_db` → **"Properties"** → **"Security"** tab
12. Click **"+"** to add privileges → Select `navy_user` → Grant **ALL** privileges
13. Click **"Save"**

---

## Option 2: Using psql Command Line

1. Open **PowerShell** or **Command Prompt**
2. Connect to PostgreSQL:
   ```powershell
   psql -U postgres
   ```
   (Enter your postgres password when prompted)

3. Run these SQL commands:
   ```sql
   DROP DATABASE IF EXISTS navy_training_db;
   DROP USER IF EXISTS navy_user;
   CREATE DATABASE navy_training_db;
   CREATE USER navy_user WITH PASSWORD 'SecureNavy2024!';
   GRANT ALL PRIVILEGES ON DATABASE navy_training_db TO navy_user;
   \q
   ```

---

## Option 3: Using SQL Script File

1. We've created a file `setup-db.sql` for you
2. Open **PowerShell** in the backend folder
3. Run:
   ```powershell
   psql -U postgres -f setup-db.sql
   ```
4. Enter your postgres password when prompted

---

## Verify Database Creation

Check if database was created successfully:

```powershell
psql -U postgres -c "\l" | Select-String "navy_training_db"
```

Or connect to verify:

```powershell
psql -U navy_user -d navy_training_db -h localhost
# Password: SecureNavy2024!
```

If successful, you should see the postgres prompt.

---

## After Database is Created

Once the database is set up, run these commands:

```powershell
# 1. Run migrations to create tables
npm run migration:run

# 2. (Optional) Seed sample data
npm run seed

# 3. Start the development server
npm run start:dev

# 4. Open Swagger UI in browser
# http://localhost:3000/api/docs
```

---

## Troubleshooting

### "password authentication failed for user postgres"
- Make sure you're entering the correct postgres password
- Try resetting postgres password using pgAdmin

### "role 'navy_user' already exists"
- The user was already created, skip the CREATE USER step
- Or drop it first: `DROP USER IF EXISTS navy_user;`

### "database 'navy_training_db' already exists"
- The database was already created, you can proceed to migrations
- Or drop it first: `DROP DATABASE IF EXISTS navy_training_db;`

### Cannot connect to PostgreSQL
- Check if PostgreSQL service is running:
  ```powershell
  Get-Service -Name postgresql*
  ```
- Start the service if stopped:
  ```powershell
  Start-Service postgresql-x64-15
  ```

---

## Current Configuration

Your `.env` file is already configured with:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=navy_user
DB_PASSWORD=SecureNavy2024!
DB_DATABASE=navy_training_db
```

These values match the database we're creating above.

---

## Next Steps After DB Setup

1. ✅ Database created
2. ⏭️ Run: `npm run migration:run`
3. ⏭️ Run: `npm run start:dev`
4. ⏭️ Access: http://localhost:3000/api/docs

---

**Need Help?** Check if you can see PostgreSQL in your Start Menu or if pgAdmin is installed.
