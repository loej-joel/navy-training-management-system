-- Nigerian Navy Training Management System - Database Setup
-- Run this with: psql -U postgres -f setup-db.sql

DROP DATABASE IF EXISTS navy_training_db;
DROP USER IF EXISTS navy_user;

CREATE DATABASE navy_training_db;
CREATE USER navy_user WITH PASSWORD 'SecureNavy2024!';
GRANT ALL PRIVILEGES ON DATABASE navy_training_db TO navy_user;

\echo 'Database setup completed successfully!'
\echo 'Database: navy_training_db'
\echo 'User: navy_user'
\echo ''
\echo 'Next steps:'
\echo '  1. npm run migration:run'
\echo '  2. npm run start:dev'
