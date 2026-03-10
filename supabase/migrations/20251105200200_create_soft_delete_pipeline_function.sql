-- Add deleted_at and deleted_by columns to pipelines table if they don't exist
ALTER TABLE public.pipelines 
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES public.profiles(id);

-- Create or replace the soft delete pipeline function
CREATE OR REPLACE FUNCTION public.soft_delete_pipeline(
  pipeline_id UUID,
  deleted_by_uuid UUID
) 
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if the user has permission to delete this pipeline
  -- (assuming pipelines have a freelancer_id column)
  IF NOT EXISTS (
    SELECT 1 FROM public.pipelines 
    WHERE id = pipeline_id 
    AND freelancer_id = deleted_by_uuid
  ) THEN
    RAISE EXCEPTION 'You do not have permission to delete this pipeline';
  END IF;

  -- Check if the pipeline is already deleted
  IF EXISTS (
    SELECT 1 FROM public.pipelines 
    WHERE id = pipeline_id 
    AND deleted_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'Pipeline is already deleted';
  END IF;

  -- Perform the soft delete on the pipeline
  UPDATE public.pipelines
  SET 
    deleted_at = now(),
    deleted_by = deleted_by_uuid
  WHERE id = pipeline_id;

  -- Soft delete all projects in this pipeline
  UPDATE public.projects
  SET 
    deleted_at = now(),
    deleted_by = deleted_by_uuid
  WHERE pipeline_id = pipeline_id;

  -- Soft delete all scope items in these projects
  UPDATE public.scope_items
  SET deleted_at = now()
  WHERE project_id IN (
    SELECT id FROM public.projects 
    WHERE pipeline_id = pipeline_id
  );

  -- Soft delete all comments in these scope items
  UPDATE public.comments
  SET deleted_at = now()
  WHERE scope_item_id IN (
    SELECT si.id 
    FROM public.scope_items si
    JOIN public.projects p ON si.project_id = p.id
    WHERE p.pipeline_id = pipeline_id
  );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.soft_delete_pipeline(UUID, UUID) TO authenticated;

-- Update RLS policies for pipelines
DROP POLICY IF EXISTS "Users can view their own pipelines" ON public.pipelines;
CREATE POLICY "Users can view their own pipelines"
  ON public.pipelines FOR SELECT
  USING (auth.uid() = freelancer_id AND deleted_at IS NULL);

-- Allow soft deletes (updating deleted_at and deleted_by)
CREATE POLICY "Users can soft delete their own pipelines"
  ON public.pipelines FOR UPDATE
  USING (auth.uid() = freelancer_id)
  WITH CHECK (
    -- Allow updating deleted_at and deleted_by only if the pipeline is not already deleted
    (auth.uid() = freelancer_id) AND
    (deleted_at IS NULL OR (SELECT deleted_at FROM public.pipelines WHERE id = pipelines.id) IS NOT NULL)
  );

-- Update the delete policy to only allow soft deletes (not actual deletes)
DROP POLICY IF EXISTS "Users can delete their own pipelines" ON public.pipelines;
CREATE POLICY "Users can delete their own pipelines"
  ON public.pipelines FOR DELETE
  USING (false); -- Prevent actual deletes, only allow soft deletes

-- Update the update policy to ensure other fields can still be updated
DROP POLICY IF EXISTS "Users can update their own pipelines" ON public.pipelines;
CREATE POLICY "Users can update their own pipelines"
  ON public.pipelines FOR UPDATE
  USING (auth.uid() = freelancer_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = freelancer_id);
