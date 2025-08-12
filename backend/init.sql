-- QuickCourt Database Initialization Script
-- This script runs when the PostgreSQL container starts

-- Create database if it doesn't exist
SELECT 'CREATE DATABASE quickcourt_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'quickcourt_db')\gexec

-- Connect to the database
\c quickcourt_db;

-- Create extensions if they don't exist
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE quickcourt_db TO quickcourt_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO quickcourt_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO quickcourt_user;

-- Set timezone
SET timezone = 'UTC';

-- Log successful initialization
SELECT 'QuickCourt database initialized successfully' as status; 