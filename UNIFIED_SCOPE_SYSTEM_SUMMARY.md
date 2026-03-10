# Unified Scope Items System

## Overview
Refactored scope items to use a unified tracking system that works across all project types (standalone, pipeline client, pipeline worker) with lifecycle tracking.

## Database Changes

### New Unified Fields

**Lifecycle Tracking:**
- `scope_lifecycle_stage` - Current stage: draft, proposed, accepted, locked, rejected, in_pipeline
- `original_project_id` - Project where scope was first created
- `current_project_id` - Current project containing this scope

**Two-Party Acceptance (Unified):**
- `client_accepted` - Whether client has accepted
- `client_accepted_at` - When client accepted
- `client_accepted_by` - Who accepted (email)
- `owner_accepted` - Whether owner has accepted
- `owner_accepted_at` - When owner accepted
- `owner_accepted_by` - Who accepted (email)
- `is_locked` - TRUE when both parties accept (immutable)
- `locked_at` - When item was locked

**Rejection Tracking:**
- `rejected_by` - Who rejected (email)
- `rejected_at` - When rejected
- `rejection_reason` - Why rejected

**Amendment/Proposal:**
- `amendment_number` - Version number (integer)
- `suggested_price_increase` - Price change amount
- `price_increase_reason` - Justification

**Pipeline Tracking:**
- `pipeline_id` - Parent pipeline project
- `transferred_from_project_id` - Previous project
- `transferred_at` - When transferred
- `transfer_history` - JSON array of transfers

### Legacy Fields (Kept for Backward Compatibility)
- `accepted` → Maps to `client_accepted`
- `accepted_at` → Maps to `client_accepted_at`
- `accepted_by` → Maps to `client_accepted_by`
- `opposite_party_accepted` → Maps to `owner_accepted`
- `opposite_party_accepted_at` → Maps to `owner_accepted_at`
- `opposite_party_accepted_by` → Maps to `owner_accepted_by`

## Code Changes

### TypeScript Interface (`src/hooks/useScopeItems.tsx`)
- Updated `ScopeItem` interface with all new fields
- Kept legacy fields for backward compatibility
- Added proper typing for lifecycle stages and transfer history

### Mutations Updated
1. **acceptScopeItem** - Now sets `client_accepted` and `scope_lifecycle_stage`
2. **acceptAsOppositeParty** - Now sets `owner_accepted` and `scope_lifecycle_stage`
3. **rejectScopeItem** - Now sets `scope_lifecycle_stage: 'rejected'`

### UI Components Updated
1. **ProjectEditor.tsx**
   - Uses `client_accepted` and `owner_accepted` instead of legacy fields
   - Shows proper badges for acceptance states
   - Disables editing based on unified fields

2. **ClientView.tsx**
   - Uses `owner_accepted` instead of `opposite_party_accepted`
   - Shows proper acceptance states

## How It Works

### Acceptance Flow
1. **Client creates scope** → `created_by_role: 'client'`, `scope_lifecycle_stage: 'proposed'`
2. **Owner accepts** → `owner_accepted: true`, `scope_lifecycle_stage: 'accepted'`
3. **Client accepts** → `client_accepted: true`, `scope_lifecycle_stage: 'locked'`, `is_locked: true`

### Rejection Flow
1. **Either party rejects** → `rejected_by`, `rejected_at`, `rejection_reason` set
2. **Lifecycle stage** → `scope_lifecycle_stage: 'rejected'`
3. **Creator can edit** → Rejected items become editable again

### Pipeline Flow (Future)
1. **Scope created in client subproject** → `original_project_id` set
2. **Transferred to worker subproject** → `current_project_id` updated, transfer logged
3. **Transfer history** → JSON array tracks all movements

## SQL Migration

Run `UNIFIED_SCOPE_ITEMS_SCHEMA.sql` in Supabase SQL Editor to:
1. Add all new columns
2. Migrate existing data from legacy fields
3. Set proper lifecycle stages
4. Create indexes for performance

## Benefits

1. **Unified System** - Same logic for all project types
2. **Clear Lifecycle** - Easy to track scope state
3. **Pipeline Ready** - Built-in support for scope transfers
4. **Backward Compatible** - Legacy fields still work
5. **Transparent** - Both parties see same information
6. **Auditable** - Full history of changes and transfers
