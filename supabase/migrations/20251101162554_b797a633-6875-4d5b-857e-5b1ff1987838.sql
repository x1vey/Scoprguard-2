-- Step 2: Rename pipeline_id to parent_project_id
ALTER TABLE projects RENAME COLUMN pipeline_id TO parent_project_id;

-- Create assignments table for client subprojects
CREATE TABLE public.assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  subproject_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add assignment_id to scope_items
ALTER TABLE scope_items ADD COLUMN assignment_id UUID REFERENCES assignments(id) ON DELETE SET NULL;

-- Add assignment_type_id to projects (for worker subprojects)
ALTER TABLE projects ADD COLUMN assignment_type_id UUID REFERENCES assignments(id) ON DELETE SET NULL;

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  metadata JSONB
);

-- Enable RLS
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for assignments
CREATE POLICY "Users can view assignments in their subprojects"
  ON public.assignments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = assignments.subproject_id
      AND (p.freelancer_id = auth.uid() OR p.client_user_id = auth.uid())
    )
  );

CREATE POLICY "Users can create assignments in their client subprojects"
  ON public.assignments FOR INSERT
  WITH CHECK (
    auth.uid() = created_by
    AND EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = assignments.subproject_id
      AND p.freelancer_id = auth.uid()
      AND p.project_type = 'client_subproject'
    )
  );

CREATE POLICY "Users can update assignments in their client subprojects"
  ON public.assignments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = assignments.subproject_id
      AND p.freelancer_id = auth.uid()
      AND p.project_type = 'client_subproject'
    )
  );

CREATE POLICY "Users can delete assignments in their client subprojects"
  ON public.assignments FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = assignments.subproject_id
      AND p.freelancer_id = auth.uid()
      AND p.project_type = 'client_subproject'
    )
  );

-- RLS policies for notifications
CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

-- Add trigger for updated_at
CREATE TRIGGER update_assignments_updated_at
  BEFORE UPDATE ON public.assignments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add indexes
CREATE INDEX idx_scope_items_assignment_id ON scope_items(assignment_id);
CREATE INDEX idx_projects_parent_project_id ON projects(parent_project_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_project_id ON notifications(project_id);