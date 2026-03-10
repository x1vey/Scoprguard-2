-- Drop all existing UPDATE policies
DROP POLICY IF EXISTS "Public can mark projects as complete" ON public.projects;
DROP POLICY IF EXISTS "Users can soft delete their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON public.projects;
DROP POLICY IF EXISTS "Authenticated users can mark projects as complete" ON public.projects;

-- Create a single comprehensive policy for authenticated users
CREATE POLICY "Users can update their own projects"
ON public.projects
AS PERMISSIVE
FOR UPDATE
TO authenticated
USING (auth.uid() = freelancer_id)
WITH CHECK (
  auth.uid() = freelancer_id AND (
    -- Allow soft delete (setting deleted_at)
    (deleted_at IS NOT NULL) OR
    -- Allow marking as complete
    (completed = true) OR
    -- Allow other updates (title, client info, etc.)
    (deleted_at IS NULL AND completed = false)
  )
);

-- Separate policy for public/anonymous users to mark as complete
CREATE POLICY "Anyone can mark projects as complete"
ON public.projects
AS PERMISSIVE
FOR UPDATE
TO public
USING (deleted_at IS NULL)
WITH CHECK (completed = true);