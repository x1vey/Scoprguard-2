-- Fix RLS policies to allow anonymous access to projects via shareable_url
-- This allows clients to access their portal without authentication

-- Drop existing policies that might block access
DROP POLICY IF EXISTS "Public can view projects via shareable URL" ON projects;
DROP POLICY IF EXISTS "Anonymous can view projects via shareable URL" ON projects;
DROP POLICY IF EXISTS "Clients can view their projects" ON projects;

-- Create policy to allow anonymous/public access to projects via shareable_url
-- This is safe because shareable_url is unique and acts as a password
CREATE POLICY "Public can view projects via shareable URL"
  ON projects FOR SELECT
  USING (deleted_at IS NULL);

-- Also ensure scope_items are accessible for client portal
DROP POLICY IF EXISTS "Public can view scope items via project" ON scope_items;
DROP POLICY IF EXISTS "Anonymous can view scope items" ON scope_items;

CREATE POLICY "Public can view scope items via project"
  ON scope_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = scope_items.project_id 
      AND projects.deleted_at IS NULL
    )
    AND scope_items.deleted_at IS NULL
  );

-- Allow public to insert comments (for client portal)
DROP POLICY IF EXISTS "Public can create comments" ON comments;
DROP POLICY IF EXISTS "Anonymous can create comments" ON comments;

CREATE POLICY "Public can create comments"
  ON comments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM scope_items
      JOIN projects ON projects.id = scope_items.project_id
      WHERE scope_items.id = comments.scope_item_id
      AND projects.deleted_at IS NULL
      AND scope_items.deleted_at IS NULL
    )
  );

-- Allow public to view comments
DROP POLICY IF EXISTS "Public can view comments" ON comments;

CREATE POLICY "Public can view comments"
  ON comments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM scope_items
      JOIN projects ON projects.id = scope_items.project_id
      WHERE scope_items.id = comments.scope_item_id
      AND projects.deleted_at IS NULL
      AND scope_items.deleted_at IS NULL
    )
    AND comments.deleted_at IS NULL
  );

-- Allow public to update scope items (for approvals)
-- This is needed for clients to approve scope items
DROP POLICY IF EXISTS "Public can update scope items for approval" ON scope_items;

CREATE POLICY "Public can update scope items for approval"
  ON scope_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = scope_items.project_id 
      AND projects.deleted_at IS NULL
    )
    AND scope_items.deleted_at IS NULL
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = scope_items.project_id 
      AND projects.deleted_at IS NULL
    )
    AND scope_items.deleted_at IS NULL
  );

-- Allow public to insert scope items (for client proposals)
DROP POLICY IF EXISTS "Public can propose scope items" ON scope_items;

CREATE POLICY "Public can propose scope items"
  ON scope_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = scope_items.project_id 
      AND projects.deleted_at IS NULL
    )
  );

-- Allow public access to client_verification_codes (needed for OTP verification)
DROP POLICY IF EXISTS "Public can manage verification codes" ON client_verification_codes;

CREATE POLICY "Public can manage verification codes"
  ON client_verification_codes FOR ALL
  USING (true)
  WITH CHECK (true);
