# Terms Counter-Proposal System - Implementation Summary

## ✅ Phase 1 & 2 Complete

### What's Been Implemented

#### 1. Database Migration
- **File**: `supabase/migrations/20260131000000_terms_versions.sql`
- **Features**:
  - `terms_versions` table to track all proposal versions
  - Automatic version history creation via trigger
  - Indexes for performance

#### 2. Counter Proposal Dialog Component
- **File**: `src/components/CounterProposalDialog.tsx`
- **Features**:
  - Editable form for all terms fields
  - Proposal message requirement
  - Currency selection
  - Cost certainty options
  - Validation

#### 3. Updated Hooks
- **File**: `src/hooks/useProjectTerms.tsx`
- **Added**: `proposeCounterAgreement` mutation
- **Features**:
  - Increments version number
  - Updates project_terms
  - Saves to version history
  - Resolves open disputes
  - Resets acceptance status

#### 4. Updated Client Contract Dialog
- **File**: `src/components/ClientContractDialog.tsx`
- **Added**:
  - Counter-proposal button when disputed
  - Integration with CounterProposalDialog
  - New prop: `onCounterProposal`

### How It Works

#### Workflow:
1. **Initial Terms**: Owner creates terms (version 1)
2. **Client Disputes**: Client raises dispute
3. **Counter-Proposal**: Either party clicks "Propose Counter-Agreement"
4. **Edit Terms**: Form opens with current terms pre-filled
5. **Submit**: Creates new version, resets acceptances
6. **Negotiation**: Process repeats until both accept same version
7. **Acceptance**: When both accept, terms are locked

### Next Steps to Complete

#### 1. Update OwnerTermsDialog
- Add counter-proposal button
- Wire up to CounterProposalDialog
- Same functionality as client side

#### 2. Update ClientView Page
- Add `onCounterProposal` handler
- Wire up to `proposeCounterAgreement` mutation

#### 3. Update ProjectEditor Page
- Add counter-proposal handling for owner

#### 4. Create Terms Version History Component
- Display all versions
- Show who proposed what
- Diff view between versions

#### 5. Run Database Migration
```bash
npx supabase db push
```

#### 6. Testing
- Test client proposing counter-agreement
- Test owner proposing counter-agreement
- Test version history
- Test acceptance after counter-proposal
- Test email notifications

### Database Schema

```sql
terms_versions (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    version INTEGER,
    scope_description TEXT,
    completion_event TEXT,
    estimated_cost NUMERIC,
    cost_certainty TEXT,
    currency TEXT,
    free_revisions INTEGER,
    custom_terms TEXT,
    proposed_by TEXT, -- 'owner' or client email
    proposal_message TEXT,
    owner_accepted_at TIMESTAMPTZ,
    client_accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ,
    UNIQUE(project_id, version)
)
```

### Status
- ✅ Database migration created
- ✅ Counter proposal dialog created
- ✅ Hook updated with mutation
- ✅ Client dialog updated
- ⏳ Owner dialog needs update
- ⏳ Pages need wiring
- ⏳ Version history component needed
- ⏳ Testing needed

---
**Next**: Complete owner-side implementation and wire up pages
