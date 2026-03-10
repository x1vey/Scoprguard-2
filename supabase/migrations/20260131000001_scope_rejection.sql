-- ============================================
-- Scope Rejection Tracking
-- Add columns to track scope rejections with reasons
-- ============================================

BEGIN;

-- Add rejection columns to scope_items
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS rejected_by TEXT;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- Add index for querying rejected items
CREATE INDEX IF NOT EXISTS idx_scope_items_rejected ON scope_items(rejected_by, rejected_at) WHERE rejected_at IS NOT NULL;

COMMIT;

-- Verification
DO $$
BEGIN
    RAISE NOTICE '✅ Scope rejection columns added successfully';
END $$;
