-- Update the public view policy to filter out items not visible to client
DROP POLICY IF EXISTS "Public can view scope items via project" ON scope_items;

CREATE POLICY "Public can view scope items via project" ON scope_items
  FOR SELECT
  USING (
    deleted_at IS NULL 
    AND visible_to_client = true
  );