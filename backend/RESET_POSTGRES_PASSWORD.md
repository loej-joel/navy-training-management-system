# Reset PostgreSQL Password Guide

You need to reset the postgres user password. Here are two methods:

---

## Method 1: Using Windows Services & Config File (Recommended)

### Step 1: Stop PostgreSQL Service

Open PowerShell as **Administrator** and run:

```powershell
Stop-Service postgresql-x64-15
```

### Step 2: Find pg_hba.conf File

Common locations:
- `C:\Program Files\PostgreSQL\15\data\pg_hba.conf`
- `C:\Program Files\PostgreSQL\14\data\pg_hba.conf`
- `C:\PostgreSQL\data\pg_hba.conf`

Or find it with:

```powershell
Get-ChildItem -Path "C:\Program Files\PostgreSQL" -Recurse -Filter "pg_hba.conf" -ErrorAction SilentlyContinue
```

### Step 3: Edit pg_hba.conf

1. Open `pg_hba.conf` with **Notepad as Administrator**
2. Find lines that look like this:

```
# IPv4 local connections:
host    all             all             127.0.0.1/32            scram-sha-256
# IPv6 local connections:
host    all             all             ::1/128                 scram-sha-256
```

3. **Change** `scram-sha-256` to `trust` temporarily:

```
# IPv4 local connections:
host    all             all             127.0.0.1/32            trust
# IPv6 local connections:
host    all             all             ::1/128                 trust
```

4. **Save** the file

### Step 4: Start PostgreSQL Service

```powershell
Start-Service postgresql-x64-15
```

### Step 5: Reset Password (No password needed now)

```powershell
psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"
```

### Step 6: Revert pg_hba.conf

1. Open `pg_hba.conf` again
2. Change `trust` back to `scram-sha-256`
3. Save the file

### Step 7: Restart PostgreSQL

```powershell
Restart-Service postgresql-x64-15
```

### Step 8: Test New Password

```powershell
$env:PGPASSWORD='postgres'; psql -U postgres -c "SELECT version();"
```

**Success!** Your postgres password is now: `postgres`

---

## Method 2: Use Stack Builder (If Installed)

1. Open **Stack Builder** from Start Menu (came with PostgreSQL)
2. Look for password reset option
3. Follow the wizard

---

## Method 3: Reinstall PostgreSQL (Last Resort)

If the above doesn't work, you can:

1. Uninstall PostgreSQL from Control Panel
2. Delete `C:\Program Files\PostgreSQL` folder
3. Download fresh installer from: https://www.postgresql.org/download/windows/
4. During installation, set password to: `postgres` (simple and easy to remember)
5. After reinstall, come back and run our setup

---

## After Password Reset

Once you have reset the password to `postgres`, run our setup:

```powershell
cd f:\joel\navy-training-management-system\backend

# Set the password
$env:PGPASSWORD='postgres'

# Create database and user
psql -U postgres -c "CREATE DATABASE navy_training_db;"
psql -U postgres -c "CREATE USER navy_user WITH PASSWORD 'SecureNavy2024!';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE navy_training_db TO navy_user;"
```

Or just double-click: `setup-db.bat` and enter `postgres` when prompted.

---

## Quick Test

To verify your password works:

```powershell
# Try with password 'postgres'
$env:PGPASSWORD='postgres'; psql -U postgres -c "SELECT 'Password works!' as status;"
```

If you see "Password works!" - you're good to go!
