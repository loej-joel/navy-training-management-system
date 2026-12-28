@echo off
echo ================================================
echo Navy Training Management System - Database Setup
echo ================================================
echo.
echo This will create:
echo   - Database: navy_training_db
echo   - User: navy_user
echo   - Password: SecureNavy2024!
echo.
echo You will be prompted for your PostgreSQL 'postgres' user password.
echo.
pause

psql -U postgres -c "DROP DATABASE IF EXISTS navy_training_db;"
psql -U postgres -c "DROP USER IF EXISTS navy_user;"
psql -U postgres -c "CREATE DATABASE navy_training_db;"
psql -U postgres -c "CREATE USER navy_user WITH PASSWORD 'SecureNavy2024!';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE navy_training_db TO navy_user;"

echo.
echo ================================================
echo Database setup complete!
echo ================================================
echo.
echo Next steps:
echo   1. npm run migration:run
echo   2. npm run start:dev
echo.
pause
