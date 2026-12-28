# pgAdmin Database Setup Guide - Step by Step

## 📋 What We're Creating

- **Database Name:** `navy_training_db`
- **Username:** `navy_user`
- **Password:** `SecureNavy2024!`

---

## Step 1: Open pgAdmin

1. Press **Windows Key** and type `pgadmin`
2. Click on **pgAdmin 4** to open it
3. It will open in your web browser (this is normal!)

---

## Step 2: Connect to PostgreSQL Server

1. In the left sidebar, you'll see **"Servers"**
2. Click the **▶** arrow next to "Servers" to expand it
3. You should see **"PostgreSQL 15"** (or similar)
4. **Right-click** on "PostgreSQL 15" and select **"Connect Server"**
5. Enter your **postgres password** when prompted
6. Click **"OK"**

✅ **Success indicator:** The server name will have a green plug icon

---

## Step 3: Create the Database

1. Under your connected server, find **"Databases"**
2. **Right-click** on "Databases"
3. Hover over **"Create"** → Click **"Database..."**

A dialog box will open:

4. **General Tab:**
   - **Database:** `navy_training_db`
   - **Owner:** postgres (leave as default)
   - **Comment:** (optional) `Nigerian Navy Training Management System`

5. Click **"Save"** button at the bottom

✅ **Success indicator:** You'll see `navy_training_db` in the database list

---

## Step 4: Create the Database User

1. In the left sidebar, under your server, find **"Login/Group Roles"**
2. **Right-click** on "Login/Group Roles"
3. Hover over **"Create"** → Click **"Login/Group Role..."**

A dialog box will open with multiple tabs:

### General Tab:
4. **Name:** `navy_user`

### Definition Tab:
5. Click on the **"Definition"** tab
6. **Password:** `SecureNavy2024!`
7. **Password expiration:** (leave blank - no expiration)

### Privileges Tab:
8. Click on the **"Privileges"** tab
9. **Can login?:** Switch to **"Yes"** (very important!)
10. **Superuser?:** Leave as "No"
11. **Create roles?:** Leave as "No"
12. **Create databases?:** Leave as "No"

11. Click **"Save"** button at the bottom

✅ **Success indicator:** You'll see `navy_user` in the Login/Group Roles list

---

## Step 5: Grant Privileges to User

Now we need to give `navy_user` permission to access `navy_training_db`:

1. **Right-click** on `navy_training_db` (in the Databases list)
2. Click **"Properties"**

A dialog box will open:

3. Click on the **"Security"** tab
4. In the "Privileges" section, click the **"+"** button (top right)

A new row will appear:

5. **Grantee:** Select `navy_user` from dropdown
6. **Privileges:** Click the dropdown and select **"ALL"**
   - Or manually check: SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, CREATE, CONNECT, TEMPORARY, EXECUTE, USAGE
7. **Grantor:** postgres (leave as default)

8. Click **"Save"** button at the bottom

✅ **Success indicator:** `navy_user` appears in the privileges list with "ALL" permissions

---

## Step 6: Verify Setup

Let's make sure everything is working:

1. In the left sidebar, **right-click** on `navy_training_db`
2. Hover over **"Query Tool"** and click it

A query editor will open:

3. Copy and paste this SQL:
```sql
-- Check current database
SELECT current_database();

-- Check current user permissions
SELECT * FROM information_schema.table_privileges 
WHERE grantee = 'navy_user' 
LIMIT 5;
```

4. Click the **"Execute"** button (▶ play icon) or press **F5**

✅ **Success indicator:** 
- First query shows: `navy_training_db`
- Second query shows privileges for `navy_user`

---

## 🎉 Setup Complete!

Your PostgreSQL database is now ready! You should have:

- ✅ Database: `navy_training_db` created
- ✅ User: `navy_user` created with password
- ✅ User can login
- ✅ User has ALL privileges on the database

---

## ⏭️ Next Steps - Run Migrations

Now that the database is ready, go back to **PowerShell** and run:

```powershell
cd f:\joel\navy-training-management-system\backend

# Run migrations to create tables
npm run migration:run
```

**Expected Output:**
```
query: SELECT * FROM current_schema()
query: SELECT * FROM "information_schema"."tables" WHERE "table_schema" = 'public' AND "table_name" = 'migrations'
query: CREATE TABLE "migrations" (...)
Migration InitialSchema1701000000000 has been executed successfully.
```

This creates all 7 tables:
- users
- courses
- course_enrollments
- course_moderators
- documents
- audit_logs
- refresh_tokens

---

## 🚀 After Migrations - Start Server

```powershell
# (Optional) Seed test data
npm run seed

# Start development server
npm run start:dev
```

**Expected Output:**
```
[Nest] 12345  - 12/07/2026, 10:30:00 AM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 12/07/2026, 10:30:00 AM     LOG [InstanceLoader] AppModule dependencies initialized
[Nest] 12345  - 12/07/2026, 10:30:01 AM     LOG [NestApplication] Nest application successfully started
[Nest] 12345  - 12/07/2026, 10:30:01 AM     LOG Application is running on: http://localhost:3000
[Nest] 12345  - 12/07/2026, 10:30:01 AM     LOG Swagger documentation available at: http://localhost:3000/api/docs
```

---

## 🌐 Access Your API

Open your browser and go to:

**http://localhost:3000/api/docs**

You'll see the Swagger UI with all 27 endpoints ready to test! 🎊

---

## 🆘 Troubleshooting

### "pgAdmin not found"
- **Solution:** Download and install pgAdmin from https://www.pgadmin.org/download/
- Or use Option 2 (command line) instead

### "Could not connect to server"
- **Solution:** Check if PostgreSQL service is running:
  ```powershell
  Get-Service -Name postgresql*
  Start-Service postgresql-x64-15
  ```

### "Password authentication failed"
- **Solution:** Use the correct postgres password (the one you set during PostgreSQL installation)

### "Role 'navy_user' already exists"
- **Good news:** Someone already created it! Skip to Step 5 (Grant Privileges)

### "Database 'navy_training_db' already exists"
- **Good news:** Database already exists! Skip to Step 4 (Create User) or Step 5 (Grant Privileges)

---

## 📸 Visual Checklist

After completing all steps, your pgAdmin should show:

```
Servers
└── PostgreSQL 15
    ├── Databases
    │   ├── postgres
    │   ├── navy_training_db ← You created this!
    │   └── ...
    └── Login/Group Roles
        ├── postgres
        ├── navy_user ← You created this!
        └── ...
```

---

**Ready? Let's do this!** 🚀

Follow the steps above, and let me know when you've completed Step 6 (Verification) so we can proceed with running the migrations!
