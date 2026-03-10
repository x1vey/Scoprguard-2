-- ============================================
-- SIMPLE: Add Missing Columns to scope_items
-- Run this in Supabase SQL Editor NOW
-- ============================================

-- Add rejection tracking
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS rejected_by TEXT;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- Add two-party acceptance tracking
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS client_accepted BOOLEAN DEFAULT FALSE;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS client_accepted_at TIMESTAMPTZ;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS client_accepted_by TEXT;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS owner_accepted BOOLEAN DEFAULT FALSE;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS owner_accepted_at TIMESTAMPTZ;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS owner_accepted_by TEXT;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS is_locked BOOLEAN DEFAULT FALSE;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS locked_at TIMESTAMPTZ;

-- Add other missing columns
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS created_by TEXT;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS amendment_number INTEGER DEFAULT 0;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS suggested_price_increase NUMERIC(10,2);
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS price_increase_reason TEXT;

-- Migrate existing data from old columns to new columns
UPDATE scope_items 
SET 
    client_accepted = COALESCE(accepted, FALSE),
    client_accepted_at = accepted_at,
    client_accepted_by = accepted_by
WHERE client_accepted IS NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_scope_items_rejected ON scope_items(rejected_by, rejected_at) WHERE rejected_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_scope_items_locked ON scope_items(is_locked) WHERE is_locked = TRUE;

-- Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'scope_items' 
AND column_name IN (
    'rejected_by', 'rejected_at', 'rejection_reason',
    'client_accepted', 'client_accepted_at', 'client_accepted_by',
    'owner_accepted', 'owner_accepted_at', 'owner_accepted_by',
    'is_locked', 'locked_at', 'created_by',
    'amendment_number', 'suggested_price_increase', 'price_increase_reason'
)
ORDER BY column_name;
