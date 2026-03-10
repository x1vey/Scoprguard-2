-- Create custom types table for client projects
CREATE TABLE public.custom_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID NOT NULL REFERENCES auth.users(id),
  UNIQUE(project_id, name)
);

ALTER TABLE public.custom_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view custom types for their projects"
  ON public.custom_types FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = custom_types.project_id
      AND p.freelancer_id = auth.uid()
    )
  );

CREATE POLICY "Users can create custom types for their projects"
  ON public.custom_types FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = custom_types.project_id
      AND p.freelancer_id = auth.uid()
    )
    AND auth.uid() = created_by
  );

CREATE POLICY "Users can delete custom types for their projects"
  ON public.custom_types FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = custom_types.project_id
      AND p.freelancer_id = auth.uid()
    )
  );

-- Add custom_type_id to scope_items
ALTER TABLE public.scope_items
  ADD COLUMN custom_type_id UUID REFERENCES public.custom_types(id) ON DELETE SET NULL;

-- Add custom_type_id to workers for type assignment
ALTER TABLE public.workers
  ADD COLUMN custom_type_id UUID REFERENCES public.custom_types(id) ON DELETE SET NULL;