# Scope Acceptance System - Critical Fixes

## Issues Identified

### 1. Visibility Problem
- **Current**: All scopes show in client portal regardless of who created them
- **Expected**: 
  - User-created scopes → Show in ProjectEditor (user side)
  - Client-created scopes → Show in ClientView (client portal)

### 2. Button Confusion
- **Current**: Two buttons - "Approve" and "Accept" (same meaning)
- **Expected**: 
  - "Accept" button - Accept the scope
  - "Reject" button - Reject with reason (opens dialog)

### 3. Self-Acceptance Issue
- **Current**: Creator can accept their own scope
- **Expected**: Only the opposite party can accept/reject
  - User creates → Client accepts/rejects
  - Client creates → User accepts/rejects

## Implementation Plan

### Step 1: Fix Visibility Logic

#### In ProjectEditor (User Side):
```typescript
// Show scopes where:
// 1. Created by user (created_by_role === 'freelancer')
// 2. OR accepted by client (for tracking)
const userSideScopes = scopeItems.filter(item => 
  item.created_by_role === 'freelancer' || 
  item.created_by === user?.id ||
  item.created_by === user?.email
);
```

#### In ClientView (Client Side):
```typescript
// Show scopes where:
// 1. Created by client (created_by_role === 'client')
// 2. OR created by user but visible to client
const clientSideScopes = scopeItems.filter(item =>
  item.created_by_role === 'client' ||
  (item.created_by_role === 'freelancer' && item.visible_to_client === true)
);
```

### Step 2: Remove Approve Button, Add Reject

#### Current Buttons:
- ❌ Approve (remove)
- ✅ Accept (keep)

#### New Buttons:
- ✅ Accept (keep)
- ✅ Reject (add with reason dialog)

### Step 3: Prevent Self-Acceptance

#### Logic:
```typescript
const canAccept = (item: ScopeItem, currentUser: User, isClient: boolean) => {
  // Already locked - no one can accept
  if (item.is_locked) return false;
  
  // Already accepted by current party
  if (isClient && item.accepted) return false;
  if (!isClient && item.opposite_party_accepted) return false;
  
  // Creator cannot accept their own scope
  if (isClient && item.created_by_role === 'client') return false;
  if (!isClient && item.created_by_role === 'freelancer') return false;
  
  return true;
};
```

## Database Changes Needed

### Add rejection tracking to scope_items:
```sql
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS rejected_by TEXT;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ;
ALTER TABLE scope_items ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
```

## Files to Update

1. ✅ `src/hooks/useScopeItems.tsx` - Add reject mutation
2. ✅ `src/pages/ProjectEditor.tsx` - Fix visibility, remove approve, add reject
3. ✅ `src/pages/ClientView.tsx` - Fix visibility, remove approve, add reject
4. ✅ `src/components/ScopeRejectionDialog.tsx` - New component for rejection
5. ✅ Database migration for rejection columns

## Expected Behavior After Fix

### User Creates Scope:
1. User adds scope in ProjectEditor
2. Scope appears in ProjectEditor (user side)
3. Scope appears in ClientView (client portal) with "Accept" and "Reject" buttons
4. User cannot accept their own scope
5. Client can accept or reject with reason

### Client Creates Scope:
1. Client adds scope in ClientView
2. Scope appears in ClientView (client portal)
3. Scope appears in ProjectEditor (user side) with "Accept" and "Reject" buttons
4. Client cannot accept their own scope
5. User can accept or reject with reason

### Acceptance Flow:
1. Party A creates scope
2. Party B sees "Accept" and "Reject" buttons
3. Party B accepts → Scope marked as accepted by Party B
4. Party A sees scope is accepted
5. When both accept → Scope locks

### Rejection Flow:
1. Party A creates scope
2. Party B clicks "Reject"
3. Dialog opens asking for reason
4. Party B provides reason and submits
5. Scope marked as rejected with reason
6. Party A sees rejection reason
7. Party A can edit or delete the rejected scope
