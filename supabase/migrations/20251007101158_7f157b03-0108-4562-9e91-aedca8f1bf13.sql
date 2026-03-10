-- Drop all existing UPDATE policies
DROP POLICY IF EXISTS "Public can mark projects as complete" ON public.projects;
DROP POLICY IF EXISTS "Users can soft delete their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON public.projects;

-- Recreate as PERMISSIVE policies (OR logic instead of AND)
CREATE POLICY "Public can mark projects as complete"
ON public.projects
FOR UPDATE
USING (deleted_at IS NULL)
WITH CHECK (completed = true);

CREATE POLICY "Users can soft delete their own projects"
ON public.projects
FOR UPDATE
USING (auth.uid() = freelancer_id AND deleted_at IS NULL)
WITH CHECK (auth.uid() = freelancer_id AND deleted_at IS NOT NULL);

CREATE POLICY "Users can update their own projects"
ON public.projects
FOR UPDATE
USING (auth.uid() = freelancer_id)
WITH CHECK (auth.uid() = freelancer_id);