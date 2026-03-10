-- Fix search_path for the set_completed_at function using CASCADE
DROP FUNCTION IF EXISTS public.set_completed_at() CASCADE;

CREATE OR REPLACE FUNCTION public.set_completed_at()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.completed = true AND OLD.completed = false THEN
    NEW.completed_at = now();
  END IF;
  RETURN NEW;
END;
$$;

-- Recreate the trigger
CREATE TRIGGER trigger_set_completed_at
BEFORE UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION public.set_completed_at();