-- Add acceptance tracking to scope_items
ALTER TABLE public.scope_items 
ADD COLUMN accepted BOOLEAN DEFAULT FALSE,
ADD COLUMN accepted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN accepted_by TEXT;

-- Update RLS policy to prevent freelancers from modifying accepted items
DROP POLICY IF EXISTS "Users can update scope items of their projects" ON public.scope_items;
CREATE POLICY "Users can update scope items of their projects"
ON public.scope_items
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE projects.id = scope_items.project_id 
    AND projects.freelancer_id = auth.uid()
  )
  AND accepted = FALSE
);

DROP POLICY IF EXISTS "Users can delete scope items of their projects" ON public.scope_items;
CREATE POLICY "Users can delete scope items of their projects"
ON public.scope_items
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE projects.id = scope_items.project_id 
    AND projects.freelancer_id = auth.uid()
  )
  AND accepted = FALSE
);

-- Allow clients to update acceptance status
CREATE POLICY "Anyone can accept scope items"
ON public.scope_items
FOR UPDATE
USING (accepted = FALSE)
WITH CHECK (TRUE);