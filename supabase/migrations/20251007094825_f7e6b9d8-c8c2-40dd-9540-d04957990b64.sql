-- Add new columns to projects table
ALTER TABLE public.projects 
ADD COLUMN client_name TEXT,
ADD COLUMN category TEXT,
ADD COLUMN completed BOOLEAN DEFAULT false,
ADD COLUMN completed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN completed_by TEXT;

-- Add index for faster filtering
CREATE INDEX idx_projects_client_name ON public.projects(client_name);
CREATE INDEX idx_projects_category ON public.projects(category);
CREATE INDEX idx_projects_completed ON public.projects(completed);

-- Update RLS policy to allow public to mark projects as complete
CREATE POLICY "Public can mark projects as complete"
ON public.projects
FOR UPDATE
USING (deleted_at IS NULL)
WITH CHECK (completed = true);

-- Add trigger to update completed_at when completed is set to true
CREATE OR REPLACE FUNCTION public.set_completed_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.completed = true AND OLD.completed = false THEN
    NEW.completed_at = now();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_completed_at
BEFORE UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION public.set_completed_at();