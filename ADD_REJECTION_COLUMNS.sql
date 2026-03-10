-- ============================================
-- Add Rejection Tracking Columns to scope_items
-- Run this in Supabase SQL Editor
-- ============================================

-- Add rejection columns
ALTER TABLE scope_items 
ADD COLUMN IF NOT EXISTS rejected_by TEXT,
ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- Add missing acceptance tracking columns (if they don't exist)
ALTER TABLE scope_items 
ADD COLUMN IF NOT EXISTS opposite_party_accepted BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS opposite_party_accepted_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS opposite_party_accepted_by TEXT,
ADD COLUMN IF NOT EXISTS is_locked BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS locked_at TIMESTAMPTZ;

-- Add missing amendment/proposal columns (if they don't exist)
ALTER TABLE scope_items 
ADD COLUMN IF NOT EXISTS amendment_number TEXT,
ADD COLUMN IF NOT EXISTS suggested_price_increase NUMERIC(10,2),
ADD COLUMN IF NOT EXISTS price_increase_reason TEXT,
ADD COLUMN IF NOT EXISTS owner_response TEXT CHECK (owner_response IN ('accept', 'decline', 'counter_offer')),
ADD COLUMN IF NOT EXISTS created_by TEXT;

-- Add index for querying rejected items
CREATE INDEX IF NOT EXISTS idx_scope_items_rejected 
ON scope_items(rejected_by, rejected_at) 
WHERE rejected_at IS NOT NULL;

-- Add index for locked items
CREATE INDEX IF NOT EXISTS idx_scope_items_locked 
ON scope_items(is_locked) 
WHERE is_locked = TRUE;

-- Verification query
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'scope_items' 
AND column_name IN (
    'rejected_by', 
    'rejected_at', 
    'rejection_reason',
    'opposite_party_accepted',
    'opposite_party_accepted_at',
    'opposite_party_accepted_by',
    'is_locked',
    'locked_at',
    'amendment_number',
    'suggested_price_increase',
    'price_increase_reason',
    'owner_response',
    'created_by'
)
ORDER BY column_name;
