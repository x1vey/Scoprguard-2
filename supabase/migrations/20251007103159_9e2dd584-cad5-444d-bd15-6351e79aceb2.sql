-- Phase 2: Allow clients to propose scope items
-- Add policy for public users to create scope items
CREATE POLICY "Public can propose scope items via shareable URL"
ON public.scope_items
AS PERMISSIVE
FOR INSERT
TO public
WITH CHECK (
  EXISTS (
    SELECT 1 FROM projects 
    WHERE projects.id = scope_items.project_id 
    AND projects.deleted_at IS NULL
  )
);

-- Phase 3: Create workers table for delegation system
CREATE TABLE public.workers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  freelancer_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  role text,
  hourly_rate numeric(10,2),
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  deleted_at timestamp with time zone,
  deleted_by uuid
);

-- Enable RLS on workers
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;

-- Workers RLS policies
CREATE POLICY "Users can view their own workers"
ON public.workers
FOR SELECT
TO authenticated
USING (auth.uid() = freelancer_id AND deleted_at IS NULL);

CREATE POLICY "Users can create their own workers"
ON public.workers
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = freelancer_id);

CREATE POLICY "Users can update their own workers"
ON public.workers
FOR UPDATE
TO authenticated
USING (auth.uid() = freelancer_id);

CREATE POLICY "Users can soft delete their own workers"
ON public.workers
FOR UPDATE
TO authenticated
USING (auth.uid() = freelancer_id AND deleted_at IS NULL);

-- Create delegations table
CREATE TABLE public.delegations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scope_item_id uuid REFERENCES public.scope_items(id) ON DELETE CASCADE NOT NULL,
  worker_id uuid REFERENCES public.workers(id) ON DELETE CASCADE NOT NULL,
  delegated_by uuid REFERENCES auth.users(id) NOT NULL,
  delegated_at timestamp with time zone DEFAULT now() NOT NULL,
  status text DEFAULT 'pending' NOT NULL,
  completed_at timestamp with time zone,
  notes text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable RLS on delegations
ALTER TABLE public.delegations ENABLE ROW LEVEL SECURITY;

-- Delegations RLS policies
CREATE POLICY "Users can view delegations for their projects"
ON public.delegations
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM scope_items si
    JOIN projects p ON p.id = si.project_id
    WHERE si.id = delegations.scope_item_id
    AND p.freelancer_id = auth.uid()
  )
);

CREATE POLICY "Users can create delegations for their projects"
ON public.delegations
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = delegated_by AND
  EXISTS (
    SELECT 1 FROM scope_items si
    JOIN projects p ON p.id = si.project_id
    WHERE si.id = delegations.scope_item_id
    AND p.freelancer_id = auth.uid()
  )
);

CREATE POLICY "Users can update delegations for their projects"
ON public.delegations
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM scope_items si
    JOIN projects p ON p.id = si.project_id
    WHERE si.id = delegations.scope_item_id
    AND p.freelancer_id = auth.uid()
  )
);

-- Add triggers for updated_at
CREATE TRIGGER update_workers_updated_at
BEFORE UPDATE ON public.workers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_delegations_updated_at
BEFORE UPDATE ON public.delegations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();