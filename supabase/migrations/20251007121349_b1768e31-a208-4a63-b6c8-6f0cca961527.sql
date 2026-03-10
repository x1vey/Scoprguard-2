-- Create project folders table
CREATE TABLE public.project_folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  freelancer_id UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.project_folders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own folders"
  ON public.project_folders FOR SELECT
  USING (auth.uid() = freelancer_id);

CREATE POLICY "Users can create their own folders"
  ON public.project_folders FOR INSERT
  WITH CHECK (auth.uid() = freelancer_id);

CREATE POLICY "Users can update their own folders"
  ON public.project_folders FOR UPDATE
  USING (auth.uid() = freelancer_id);

CREATE POLICY "Users can delete their own folders"
  ON public.project_folders FOR DELETE
  USING (auth.uid() = freelancer_id);

CREATE TRIGGER update_project_folders_updated_at
  BEFORE UPDATE ON public.project_folders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create pipelines table
CREATE TABLE public.pipelines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  freelancer_id UUID NOT NULL REFERENCES auth.users(id),
  folder_id UUID REFERENCES public.project_folders(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.pipelines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own pipelines"
  ON public.pipelines FOR SELECT
  USING (auth.uid() = freelancer_id);

CREATE POLICY "Users can create their own pipelines"
  ON public.pipelines FOR INSERT
  WITH CHECK (auth.uid() = freelancer_id);

CREATE POLICY "Users can update their own pipelines"
  ON public.pipelines FOR UPDATE
  USING (auth.uid() = freelancer_id);

CREATE POLICY "Users can delete their own pipelines"
  ON public.pipelines FOR DELETE
  USING (auth.uid() = freelancer_id);

CREATE TRIGGER update_pipelines_updated_at
  BEFORE UPDATE ON public.pipelines
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create categories table
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pipeline_id UUID NOT NULL REFERENCES public.pipelines(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  assigned_worker_id UUID REFERENCES public.workers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view categories in their pipelines"
  ON public.categories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.pipelines p
      WHERE p.id = categories.pipeline_id
      AND p.freelancer_id = auth.uid()
    )
  );

CREATE POLICY "Users can create categories in their pipelines"
  ON public.categories FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.pipelines p
      WHERE p.id = categories.pipeline_id
      AND p.freelancer_id = auth.uid()
    )
  );

CREATE POLICY "Users can update categories in their pipelines"
  ON public.categories FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.pipelines p
      WHERE p.id = categories.pipeline_id
      AND p.freelancer_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete categories in their pipelines"
  ON public.categories FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.pipelines p
      WHERE p.id = categories.pipeline_id
      AND p.freelancer_id = auth.uid()
    )
  );

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add project_type enum
CREATE TYPE public.project_type AS ENUM ('standard', 'client_project', 'worker_project');

-- Update projects table
ALTER TABLE public.projects
  ADD COLUMN folder_id UUID REFERENCES public.project_folders(id) ON DELETE SET NULL,
  ADD COLUMN pipeline_id UUID REFERENCES public.pipelines(id) ON DELETE SET NULL,
  ADD COLUMN project_type public.project_type NOT NULL DEFAULT 'standard';

-- Add worker_status enum for scope items
CREATE TYPE public.worker_status AS ENUM ('pending', 'accepted', 'rejected', 'removed');

-- Update scope_items table
ALTER TABLE public.scope_items
  ADD COLUMN category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  ADD COLUMN assigned_worker_id UUID REFERENCES public.workers(id) ON DELETE SET NULL,
  ADD COLUMN worker_status public.worker_status DEFAULT 'pending',
  ADD COLUMN worker_rejected_at TIMESTAMPTZ,
  ADD COLUMN freelancer_decision TEXT; -- 'self', 'reassign', 'reject'