# Terms Counter-Proposal System - Requirements

## Overview
Enable both parties (client and owner) to propose counter-agreements by editing disputed terms, creating a negotiation workflow until both parties reach agreement.

## User Stories

### US-1: View Disputed Terms
**As a** client or owner  
**I want to** see when terms are disputed and by whom  
**So that** I understand the current negotiation status

**Acceptance Criteria:**
- 1.1 Both parties can see dispute status on terms
- 1.2 Dispute shows who raised it (client email or "Project Owner")
- 1.3 Dispute shows the reason/message
- 1.4 Dispute shows any proposed changes
- 1.5 Works in all project types (normal, pipeline client, pipeline worker)

### US-2: Propose Counter-Agreement (Edit Terms)
**As a** client or owner  
**I want to** edit the existing terms to propose a counter-agreement  
**So that** we can negotiate until we reach mutual agreement

**Acceptance Criteria:**
- 2.1 When terms are disputed, both parties see "Propose Counter-Agreement" button
- 2.2 Button opens an editable form with current terms pre-filled
- 2.3 User can edit: scope_description, completion_event, estimated_cost, cost_certainty, free_revisions, custom_terms
- 2.4 User must provide a message explaining the changes
- 2.5 Submitting creates a new terms version (increments version number)
- 2.6 New version resets acceptance status (both parties must re-accept)
- 2.7 Previous dispute is marked as resolved
- 2.8 New terms status becomes "pending_client" or "pending_owner" depending on who proposed

### US-3: Terms Version History
**As a** client or owner  
**I want to** see the history of terms proposals  
**So that** I can track the negotiation process

**Acceptance Criteria:**
- 3.1 Each terms version is stored with version number
- 3.2 Can view previous versions (read-only)
- 3.3 Shows who proposed each version
- 3.4 Shows timestamp of each version
- 3.5 Shows what changed between versions (diff)

### US-4: Accept Counter-Proposal
**As a** client or owner  
**I want to** accept a counter-proposal  
**So that** we can finalize the agreement

**Acceptance Criteria:**
- 4.1 After counter-proposal, both parties must accept again
- 4.2 First party to accept sees "Waiting for [other party]"
- 4.3 When both accept, terms status becomes "accepted"
- 4.4 Locked terms cannot be edited
- 4.5 Confirmation emails sent when both accept

### US-5: Reject Counter-Proposal
**As a** client or owner  
**I want to** reject a counter-proposal and propose my own changes  
**So that** negotiation can continue

**Acceptance Criteria:**
- 5.1 Can click "Propose Changes" instead of accepting
- 5.2 Opens edit form with current counter-proposal pre-filled
- 5.3 Creates new version with user's changes
- 5.4 Negotiation continues until both parties accept same version

### US-6: Negotiation Transparency
**As a** client or owner  
**I want to** see the complete negotiation history  
**So that** I have full transparency of the agreement process

**Acceptance Criteria:**
- 6.1 Both parties see identical information
- 6.2 All disputes and resolutions are logged
- 6.3 All terms versions are accessible
- 6.4 Timeline shows who did what and when
- 6.5 Works consistently across all project types

## Data Model Changes

### project_terms table (existing)
- Keep existing columns
- `version` field tracks proposal iterations
- `status` values: "draft", "pending_client", "pending_owner", "disputed", "accepted"

### terms_disputes table (existing)
- Keep existing structure
- `resolved` marks when dispute leads to new proposal

### New: terms_versions table
```sql
CREATE TABLE terms_versions (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    version INTEGER NOT NULL,
    scope_description TEXT,
    completion_event TEXT,
    estimated_cost NUMERIC,
    cost_certainty TEXT,
    currency TEXT,
    free_revisions INTEGER,
    custom_terms TEXT,
    proposed_by TEXT, -- 'owner' or client email
    proposal_message TEXT, -- Why these changes
    owner_accepted_at TIMESTAMPTZ,
    client_accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ,
    UNIQUE(project_id, version)
);
```

## Workflow

### Initial Terms
1. Owner creates terms (version 1)
2. Status: "pending_client"
3. Client can: Accept or Dispute

### Client Disputes
1. Client raises dispute with reason
2. Status: "disputed"
3. Both parties can now propose counter-agreement

### Counter-Proposal Flow
1. Either party clicks "Propose Counter-Agreement"
2. Edits terms in form
3. Provides explanation message
4. Submits → Creates version 2
5. Previous dispute marked resolved
6. Status: "pending_[other_party]"
7. Other party can: Accept or Propose Changes

### Acceptance
1. First party accepts → their acceptance timestamp set
2. Second party accepts → both timestamps set
3. Status: "accepted"
4. Terms locked
5. Emails sent

### Continued Negotiation
- Process repeats until both parties accept same version
- Each proposal creates new version
- Full history maintained

## UI Components Needed

### 1. CounterProposalDialog
- Editable form for all terms fields
- Message field for explanation
- Preview of changes
- Submit button

### 2. TermsVersionHistory
- List of all versions
- Expandable to see details
- Diff view between versions
- Who proposed and when

### 3. Enhanced ClientContractDialog
- Add "Propose Counter-Agreement" button when disputed
- Show version number
- Link to version history

### 4. Enhanced OwnerTermsDialog
- Add "Propose Counter-Agreement" button when disputed
- Show version number
- Link to version history

## Technical Considerations

### Version Management
- Use optimistic locking to prevent concurrent edits
- Store complete terms snapshot in each version
- Calculate diffs on-the-fly for display

### Notifications
- Email both parties when new proposal submitted
- Email both parties when terms accepted
- In-app notifications for real-time updates

### Validation
- Ensure estimated_cost > 0
- Ensure free_revisions >= 0
- Validate all required fields present

## Success Metrics
- Both parties can successfully negotiate terms
- Full transparency of negotiation process
- No confusion about current terms status
- Works identically across all project types

## Out of Scope (Future)
- Real-time collaborative editing
- Video call integration for negotiation
- AI-suggested compromises
- Legal review integration
