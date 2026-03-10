-- Create or replace the soft delete function
CREATE OR REPLACE FUNCTION public.soft_delete_project(
  project_id UUID,
  deleted_by_uuid UUID
) 
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if the user has permission to delete this project
  IF NOT EXISTS (
    SELECT 1 FROM public.projects 
    WHERE id = project_id 
    AND freelancer_id = deleted_by_uuid
  ) THEN
    RAISE EXCEPTION 'You do not have permission to delete this project';
  END IF;

  -- Check if the project is already deleted
  IF EXISTS (
    SELECT 1 FROM public.projects 
    WHERE id = project_id 
    AND deleted_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'Project is already deleted';
  END IF;

  -- Perform the soft delete
  UPDATE public.projects
  SET 
    deleted_at = now(),
    deleted_by = deleted_by_uuid
  WHERE id = project_id;

  -- Also soft delete related scope items
  UPDATE public.scope_items
  SET deleted_at = now()
  WHERE project_id = project_id;

  -- Also soft delete related comments
  UPDATE public.comments
  SET deleted_at = now()
  WHERE scope_item_id IN (
    SELECT id FROM public.scope_items 
    WHERE project_id = project_id
  );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.soft_delete_project(UUID, UUID) TO authenticated;
