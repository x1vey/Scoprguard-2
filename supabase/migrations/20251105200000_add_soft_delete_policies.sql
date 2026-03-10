-- Add deleted_at and deleted_by columns to projects table if they don't exist
ALTER TABLE public.projects 
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES public.profiles(id);

-- Update the RLS policies to handle soft deletes
DROP POLICY IF EXISTS "Users can view their own projects" ON public.projects;
CREATE POLICY "Users can view their own projects"
  ON public.projects FOR SELECT
  USING (auth.uid() = freelancer_id AND deleted_at IS NULL);

-- Update public view policy to only show non-deleted projects
DROP POLICY IF EXISTS "Public can view projects via shareable URL" ON public.projects;
CREATE POLICY "Public can view projects via shareable URL"
  ON public.projects FOR SELECT
  USING (deleted_at IS NULL);

-- Allow soft deletes (updating deleted_at and deleted_by)
CREATE POLICY "Users can soft delete their own projects"
  ON public.projects FOR UPDATE
  USING (auth.uid() = freelancer_id)
  WITH CHECK (
    -- Allow updating deleted_at and deleted_by only if the project is not already deleted
    (auth.uid() = freelancer_id) AND
    (deleted_at IS NULL OR (SELECT deleted_at FROM public.projects WHERE id = projects.id) IS NOT NULL)
  );

-- Update the update policy to ensure other fields can still be updated
DROP POLICY IF EXISTS "Users can update their own projects" ON public.projects;
CREATE POLICY "Users can update their own projects"
  ON public.projects FOR UPDATE
  USING (auth.uid() = freelancer_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = freelancer_id);

-- Update the delete policy to only allow soft deletes (not actual deletes)
DROP POLICY IF EXISTS "Users can delete their own projects" ON public.projects;
CREATE POLICY "Users can delete their own projects"
  ON public.projects FOR DELETE
  USING (false); -- Prevent actual deletes, only allow soft deletes

-- Update the scope items policy to respect project deletion status
DROP POLICY IF EXISTS "Users can view scope items of their projects" ON public.scope_items;
CREATE POLICY "Users can view scope items of their projects"
  ON public.scope_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = scope_items.project_id
      AND projects.freelancer_id = auth.uid()
      AND projects.deleted_at IS NULL
    )
  );

-- Update the public scope items policy to respect project deletion status
DROP POLICY IF EXISTS "Public can view scope items via project" ON public.scope_items;
CREATE POLICY "Public can view scope items via project"
  ON public.scope_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = scope_items.project_id
      AND projects.deleted_at IS NULL
    )
  );
