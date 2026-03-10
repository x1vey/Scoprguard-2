-- Add fields to track scope item creation and visibility
ALTER TABLE scope_items
ADD COLUMN created_by_role text DEFAULT 'freelancer',
ADD COLUMN visible_to_client boolean DEFAULT true,
ADD COLUMN proposed_by text;

-- Add comment to explain the fields
COMMENT ON COLUMN scope_items.created_by_role IS 'Who created this item: freelancer, client, or worker';
COMMENT ON COLUMN scope_items.visible_to_client IS 'Whether client can see this item (for worker-created items)';
COMMENT ON COLUMN scope_items.proposed_by IS 'Client email if this is a client proposal';