-- Drop the existing problematic policy
DROP POLICY IF EXISTS "Users can soft delete their own projects" ON public.projects;

-- Create a new policy that allows soft deletion
CREATE POLICY "Users can soft delete their own projects"
ON public.projects
FOR UPDATE
USING (auth.uid() = freelancer_id AND deleted_at IS NULL)
WITH CHECK (auth.uid() = freelancer_id);