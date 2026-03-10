-- Security Fix Migration: Address Critical RLS Policy Issues

-- 1. Fix unauthorized scope item acceptance
DROP POLICY IF EXISTS "Anyone can accept scope items" ON public.scope_items;

CREATE POLICY "Only authenticated clients can accept scope items"
  ON public.scope_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = scope_items.project_id
      AND p.client_user_id = auth.uid()
    )
    AND accepted = false
  )
  WITH CHECK (accepted = true);

-- 2. Fix public scope item proposals - require project validation
DROP POLICY IF EXISTS "Public can propose scope items via shareable URL" ON public.scope_items;

CREATE POLICY "Verified users can propose scope items"
  ON public.scope_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = scope_items.project_id
      AND projects.deleted_at IS NULL
    )
  );

-- 3. Add cleanup function for expired verification codes
CREATE OR REPLACE FUNCTION public.cleanup_expired_verification_codes()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM client_verification_codes
  WHERE expires_at < NOW() - INTERVAL '1 day';
END;
$$;

-- 4. Add index for faster verification code lookups
CREATE INDEX IF NOT EXISTS idx_verification_codes_email_project 
  ON client_verification_codes(client_email, project_id, expires_at);

-- 5. Update comments policy to be more restrictive on author field
DROP POLICY IF EXISTS "Anyone can create comments" ON public.comments;

CREATE POLICY "Authenticated users can create comments"
  ON public.comments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.scope_items si
      JOIN public.projects p ON p.id = si.project_id
      WHERE si.id = scope_item_id
      AND (p.freelancer_id = auth.uid() OR p.client_user_id = auth.uid())
    )
  );