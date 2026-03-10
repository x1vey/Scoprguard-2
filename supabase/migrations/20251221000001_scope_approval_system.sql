-- Add scope approval system
-- Tracks who created scope items and who has approved them

-- Add columns to scope_items table
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS created_by TEXT;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS approved_by TEXT[] DEFAULT '{}';
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS is_locked BOOLEAN DEFAULT FALSE;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS locked_at TIMESTAMP WITH TIME ZONE;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_scope_items_created_by ON scope_items(created_by);
CREATE INDEX IF NOT EXISTS idx_scope_items_is_locked ON scope_items(is_locked);

-- Function to approve a scope item
CREATE OR REPLACE FUNCTION approve_scope_item(
  p_scope_item_id TEXT,
  p_approver_email TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_created_by TEXT;
  v_approved_by TEXT[];
  v_project_id UUID;
  v_total_parties INT;
  v_approval_count INT;
BEGIN
  -- Get scope item details
  SELECT created_by, approved_by, project_id
  INTO v_created_by, v_approved_by, v_project_id
  FROM scope_items
  WHERE id = p_scope_item_id::uuid;
  
  -- Don't allow creator to approve their own scope
  IF v_created_by = p_approver_email THEN
    RAISE EXCEPTION 'Creator cannot approve their own scope item';
  END IF;
  
  -- Don't allow duplicate approvals
  IF p_approver_email = ANY(v_approved_by) THEN
    RETURN; -- Already approved
  END IF;
  
  -- Add approver to the list
  UPDATE scope_items
  SET approved_by = array_append(approved_by, p_approver_email)
  WHERE id = p_scope_item_id::uuid;
  
  -- Count total parties (freelancer + client + workers on project)
  -- For now, we'll assume 2 parties (freelancer + client)
  -- This can be expanded to include workers
  v_total_parties := 2;
  
  -- Get updated approval count
  SELECT array_length(approved_by, 1)
  INTO v_approval_count
  FROM scope_items
  WHERE id = p_scope_item_id::uuid;
  
  -- Lock if all parties except creator have approved
  IF v_approval_count >= (v_total_parties - 1) THEN
    UPDATE scope_items
    SET 
      is_locked = TRUE,
      locked_at = NOW()
    WHERE id = p_scope_item_id::uuid;
  END IF;
END;
$$;

-- Function to remove approval
CREATE OR REPLACE FUNCTION remove_scope_approval(
  p_scope_item_id TEXT,
  p_approver_email TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Remove approver from the list
  UPDATE scope_items
  SET approved_by = array_remove(approved_by, p_approver_email)
  WHERE id = p_scope_item_id::uuid;
  
  -- Unlock if it was locked
  UPDATE scope_items
  SET 
    is_locked = FALSE,
    locked_at = NULL
  WHERE id = p_scope_item_id::uuid
  AND is_locked = TRUE;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION approve_scope_item(TEXT, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION approve_scope_item(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION remove_scope_approval(TEXT, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION remove_scope_approval(TEXT, TEXT) TO authenticated;

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Scope approval system created successfully!';
END $$;
