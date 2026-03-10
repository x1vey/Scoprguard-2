-- Function to link existing projects to a client when they sign up with Clerk
-- This will be called from the application when a client signs up
CREATE OR REPLACE FUNCTION public.link_client_projects_by_email(
  p_client_user_id TEXT,
  p_client_email TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update all projects where client_email matches and client_user_id is not yet set
  UPDATE public.projects
  SET client_user_id = p_client_user_id
  WHERE LOWER(client_email) = LOWER(p_client_email)
    AND client_user_id IS NULL;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.link_client_projects_by_email(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.link_client_projects_by_email(TEXT, TEXT) TO anon;

-- Note: Since we're using Clerk, we can't use a trigger on profiles table
-- The application will call this function when a client signs up
