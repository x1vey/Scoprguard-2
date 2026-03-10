-- Migration to change freelancer_id from UUID to TEXT to support Clerk authentication
-- Clerk user IDs are strings like "user_xxxxx", not UUIDs

-- Drop existing foreign key constraints and indexes that reference freelancer_id
ALTER TABLE IF EXISTS projects DROP CONSTRAINT IF EXISTS projects_freelancer_id_fkey;
ALTER TABLE IF EXISTS workers DROP CONSTRAINT IF EXISTS workers_freelancer_id_fkey;
ALTER TABLE IF EXISTS project_folders DROP CONSTRAINT IF EXISTS project_folders_freelancer_id_fkey;
ALTER TABLE IF EXISTS pipelines DROP CONSTRAINT IF EXISTS pipelines_freelancer_id_fkey;
ALTER TABLE IF EXISTS invoices DROP CONSTRAINT IF EXISTS invoices_created_by_fkey;

-- Change column types from UUID to TEXT
ALTER TABLE projects ALTER COLUMN freelancer_id TYPE TEXT;
ALTER TABLE workers ALTER COLUMN freelancer_id TYPE TEXT;
ALTER TABLE project_folders ALTER COLUMN freelancer_id TYPE TEXT;
ALTER TABLE pipelines ALTER COLUMN freelancer_id TYPE TEXT;

-- Also update other user ID columns that might be UUIDs
ALTER TABLE projects ALTER COLUMN deleted_by TYPE TEXT;
ALTER TABLE workers ALTER COLUMN deleted_by TYPE TEXT;
ALTER TABLE pipelines ALTER COLUMN deleted_by TYPE TEXT;

-- Update invoices table
ALTER TABLE invoices ALTER COLUMN created_by TYPE TEXT;

-- Update contracts and related tables
ALTER TABLE contracts ALTER COLUMN created_by TYPE TEXT;
ALTER TABLE contract_versions ALTER COLUMN created_by TYPE TEXT;
ALTER TABLE contract_decisions ALTER COLUMN decided_by TYPE TEXT;
ALTER TABLE contract_amendments ALTER COLUMN requester_id TYPE TEXT;

-- Update delegations table
ALTER TABLE delegations ALTER COLUMN delegated_by TYPE TEXT;
ALTER TABLE delegations ALTER COLUMN delegated_to TYPE TEXT;

-- Update assignments table if it has user references
ALTER TABLE assignments ALTER COLUMN assigned_by TYPE TEXT;
ALTER TABLE assignments ALTER COLUMN assigned_to TYPE TEXT;

-- Recreate indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_freelancer_id ON projects(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_workers_freelancer_id ON workers(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_project_folders_freelancer_id ON project_folders(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_pipelines_freelancer_id ON pipelines(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_created_by ON invoices(created_by);
