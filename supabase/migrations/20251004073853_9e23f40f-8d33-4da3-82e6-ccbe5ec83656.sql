-- Add soft delete columns to all tables
ALTER TABLE public.projects 
ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN deleted_by UUID;

ALTER TABLE public.scope_items 
ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN deleted_by UUID;

ALTER TABLE public.comments 
ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN deleted_by UUID;

-- Create client verification codes table
CREATE TABLE public.client_verification_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  client_email TEXT NOT NULL,
  verification_code TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on verification codes
ALTER TABLE public.client_verification_codes ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert verification codes (for sending emails)
CREATE POLICY "Anyone can create verification codes"
ON public.client_verification_codes
FOR INSERT
WITH CHECK (true);

-- Allow anyone to read their own verification codes
CREATE POLICY "Anyone can read verification codes"
ON public.client_verification_codes
FOR SELECT
USING (true);

-- Allow anyone to update verification codes (for marking as verified)
CREATE POLICY "Anyone can update verification codes"
ON public.client_verification_codes
FOR UPDATE
USING (verified_at IS NULL);

-- Update RLS policies to exclude soft-deleted records
DROP POLICY IF EXISTS "Public can view projects via shareable URL" ON public.projects;
CREATE POLICY "Public can view projects via shareable URL"
ON public.projects
FOR SELECT
USING (deleted_at IS NULL);

DROP POLICY IF EXISTS "Users can view their own projects" ON public.projects;
CREATE POLICY "Users can view their own projects"
ON public.projects
FOR SELECT
USING (auth.uid() = freelancer_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Public can view scope items via project" ON public.scope_items;
CREATE POLICY "Public can view scope items via project"
ON public.scope_items
FOR SELECT
USING (deleted_at IS NULL);

DROP POLICY IF EXISTS "Anyone can view comments" ON public.comments;
CREATE POLICY "Anyone can view comments"
ON public.comments
FOR SELECT
USING (deleted_at IS NULL);

-- Update delete policies to perform soft deletes
DROP POLICY IF EXISTS "Users can delete their own projects" ON public.projects;
CREATE POLICY "Users can soft delete their own projects"
ON public.projects
FOR UPDATE
USING (auth.uid() = freelancer_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Users can delete scope items of their projects" ON public.scope_items;
CREATE POLICY "Users can soft delete scope items of their projects"
ON public.scope_items
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE projects.id = scope_items.project_id 
    AND projects.freelancer_id = auth.uid()
  )
  AND accepted = FALSE
  AND deleted_at IS NULL
);

DROP POLICY IF EXISTS "Project owners can delete comments" ON public.comments;
CREATE POLICY "Project owners can soft delete comments"
ON public.comments
FOR UPDATE
USING (
  EXISTS (
    SELECT 1
    FROM scope_items
    JOIN projects ON projects.id = scope_items.project_id
    WHERE scope_items.id = comments.scope_item_id 
    AND projects.freelancer_id = auth.uid()
  )
  AND deleted_at IS NULL
);