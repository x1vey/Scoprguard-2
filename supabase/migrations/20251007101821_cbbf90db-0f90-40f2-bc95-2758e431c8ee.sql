-- Drop all existing UPDATE policies
DROP POLICY IF EXISTS "Public can mark projects as complete" ON public.projects;
DROP POLICY IF EXISTS "Users can soft delete their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON public.projects;

-- Recreate as EXPLICITLY PERMISSIVE policies
CREATE POLICY "Users can update their own projects"
ON public.projects
AS PERMISSIVE
FOR UPDATE
TO authenticated
USING (auth.uid() = freelancer_id)
WITH CHECK (auth.uid() = freelancer_id);

CREATE POLICY "Public can mark projects as complete"
ON public.projects
AS PERMISSIVE
FOR UPDATE
TO public
USING (deleted_at IS NULL)
WITH CHECK (completed = true AND auth.uid() IS NULL);

CREATE POLICY "Authenticated users can mark projects as complete"
ON public.projects
AS PERMISSIVE
FOR UPDATE
TO authenticated
USING (deleted_at IS NULL)
WITH CHECK (completed = true);