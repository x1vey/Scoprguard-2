-- ============================================
-- UNIFIED SCOPE ITEMS SCHEMA
-- Tracks scope items across all project types with lifecycle tracking
-- ============================================

BEGIN;

-- Add core tracking columns
ALTER TABLE scope_items 
ADD COLUMN IF NOT EXISTS created_by TEXT,
ADD COLUMN IF NOT EXISTS scope_lifecycle_stage TEXT CHECK (scope_lifecycle_stage IN ('draft', 'proposed', 'accepted', 'locked', 'rejected', 'in_pipeline')) DEFAULT 'draft',
ADD COLUMN IF NOT EXISTS original_project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS current_project_id UUID REFERENCES projects(id);

-- Add two-party acceptance tracking
ALTER TABLE scope_items 
ADD COLUMN IF NOT EXISTS client_accepted BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS client_accepted_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS client_accepted_by TEXT,
ADD COLUMN IF NOT EXISTS owner_accepted BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS owner_accepted_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS owner_accepted_by TEXT,
ADD COLUMN IF NOT EXISTS is_locked BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS locked_at TIMESTAMPTZ;

-- Add rejection tracking
ALTER TABLE scope_items 
ADD COLUMN IF NOT EXISTS rejected_by TEXT,
ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- Add amendment/proposal tracking
ALTER TABLE scope_items 
ADD COLUMN IF NOT EXISTS amendment_number INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS suggested_price_increase NUMERIC(10,2),
ADD COLUMN IF NOT EXISTS price_increase_reason TEXT;

-- Add pipeline tracking
ALTER TABLE scope_items 
ADD COLUMN IF NOT EXISTS pipeline_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS transferred_from_project_id UUID REFERENCES projects(id),
ADD COLUMN IF NOT EXISTS transferred_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS transfer_history JSONB DEFAULT '[]'::jsonb;

-- Update existing data: set current_project_id and original_project_id
UPDATE scope_items 
SET 
    current_project_id = project_id,
    original_project_id = project_id
WHERE current_project_id IS NULL;

-- Map old acceptance fields to new unified fields
UPDATE scope_items 
SET 
    client_accepted = COALESCE(accepted, FALSE),
    client_accepted_at = accepted_at,
    client_accepted_by = accepted_by,
    owner_accepted = COALESCE(opposite_party_accepted, FALSE),
    owner_accepted_at = opposite_party_accepted_at,
    owner_accepted_by = opposite_party_accepted_by
WHERE client_accepted IS NULL OR owner_accepted IS NULL;

-- Set lifecycle stage based on current state
UPDATE scope_items 
SET scope_lifecycle_stage = 
    CASE 
        WHEN is_locked = TRUE THEN 'locked'
        WHEN rejected_at IS NOT NULL THEN 'rejected'
        WHEN (client_accepted = TRUE OR owner_accepted = TRUE) AND is_locked = FALSE THEN 'accepted'
        WHEN created_by_role = 'client' AND client_accepted = FALSE THEN 'proposed'
        ELSE 'draft'
    END
WHERE scope_lifecycle_stage = 'draft';

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_scope_items_lifecycle ON scope_items(scope_lifecycle_stage);
CREATE INDEX IF NOT EXISTS idx_scope_items_current_project ON scope_items(current_project_id);
CREATE INDEX IF NOT EXISTS idx_scope_items_original_project ON scope_items(original_project_id);
CREATE INDEX IF NOT EXISTS idx_scope_items_pipeline ON scope_items(pipeline_id) WHERE pipeline_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_scope_items_rejected ON scope_items(rejected_by, rejected_at) WHERE rejected_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_scope_items_locked ON scope_items(is_locked) WHERE is_locked = TRUE;

-- Add comments for documentation
COMMENT ON COLUMN scope_items.scope_lifecycle_stage IS 'Current stage: draft, proposed, accepted, locked, rejected, in_pipeline';
COMMENT ON COLUMN scope_items.original_project_id IS 'Project where scope was first created';
COMMENT ON COLUMN scope_items.current_project_id IS 'Current project containing this scope';
COMMENT ON COLUMN scope_items.pipeline_id IS 'Parent pipeline project if scope is in a pipeline';
COMMENT ON COLUMN scope_items.transfer_history IS 'JSON array tracking scope movement between projects';
COMMENT ON COLUMN scope_items.client_accepted IS 'Whether client has accepted this scope';
COMMENT ON COLUMN scope_items.owner_accepted IS 'Whether owner/freelancer has accepted this scope';
COMMENT ON COLUMN scope_items.is_locked IS 'TRUE when both parties have accepted (immutable)';

COMMIT;

-- ============================================
-- VERIFICATION QUERY
-- ============================================
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'scope_items' 
AND column_name IN (
    'created_by',
    'scope_lifecycle_stage',
    'original_project_id',
    'current_project_id',
    'client_accepted',
    'client_accepted_at',
    'client_accepted_by',
    'owner_accepted',
    'owner_accepted_at',
    'owner_accepted_by',
    'is_locked',
    'locked_at',
    'rejected_by',
    'rejected_at',
    'rejection_reason',
    'amendment_number',
    'suggested_price_increase',
    'price_increase_reason',
    'pipeline_id',
    'transferred_from_project_id',
    'transferred_at',
    'transfer_history'
)
ORDER BY column_name;

-- Show sample data
SELECT 
    id,
    content,
    scope_lifecycle_stage,
    original_project_id,
    current_project_id,
    client_accepted,
    owner_accepted,
    is_locked,
    rejected_at,
    pipeline_id
FROM scope_items 
LIMIT 5;
