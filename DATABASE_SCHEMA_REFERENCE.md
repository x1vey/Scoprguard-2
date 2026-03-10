# Database Schema Reference - Code to Database Mapping

## 📊 Complete Table Structure Reference

This document shows the exact column names used in your TypeScript code and what they should be in the database.

---

## Table: `projects`

**TypeScript Interface:** `Project` (src/hooks/useProjects.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `freelancer_id` | `freelancer_id` | TEXT | Owner/freelancer ID (Clerk) |
| `title` | `title` | TEXT | Project title |
| `client_name` | `client_name` | TEXT | Client name |
| `client_email` | `client_email` | TEXT | Client email |
| `category` | `category` | TEXT | Project category |
| `shareable_url` | `shareable_url` | TEXT | Unique shareable URL |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | `updated_at` | TIMESTAMPTZ | Last update timestamp |
| `completed` | `completed` | BOOLEAN | Completion status |
| `completed_at` | `completed_at` | TIMESTAMPTZ | Completion timestamp |
| `completed_by` | `completed_by` | TEXT | Who completed it |
| `folder_id` | `folder_id` | UUID | FK to project_folders |
| `parent_project_id` | `parent_project_id` | UUID | FK to projects (for pipelines) |
| `project_type` | `project_type` | TEXT | Type: standard, client_subproject, worker_subproject, etc. |
| `assignment_type_id` | `assignment_type_id` | UUID | FK to assignments |
| `deleted_at` | `deleted_at` | TIMESTAMPTZ | Soft delete timestamp |

---

## Table: `scope_items`

**TypeScript Interface:** `ScopeItem` (src/hooks/useScopeItems.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `project_id` | `project_id` | UUID | FK to projects |
| `content` | `content` | TEXT | Scope item description |
| `type` | `type` | TEXT | feature, deliverable, revision, milestone |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | `updated_at` | TIMESTAMPTZ | Last update timestamp |
| `accepted` | `accepted` | BOOLEAN | Client acceptance status |
| `accepted_at` | `accepted_at` | TIMESTAMPTZ | When client accepted |
| `accepted_by` | `accepted_by` | TEXT | Who accepted (client email) |
| `custom_type_id` | `custom_type_id` | UUID | FK to custom_types |
| `created_by_role` | `created_by_role` | TEXT | freelancer, client, worker |
| `visible_to_client` | `visible_to_client` | BOOLEAN | Visibility flag |
| `proposed_by` | `proposed_by` | TEXT | Who proposed it |
| `assignment_id` | `assignment_id` | UUID | FK to assignments |
| `worker_status` | `worker_status` | TEXT | pending, accepted, rejected |
| `worker_rejected_at` | `worker_rejected_at` | TIMESTAMPTZ | When worker rejected |
| `created_by` | `created_by` | TEXT | Creator email/ID |
| `approved_by` | `approved_by` | TEXT[] | Array of approver emails |
| `is_locked` | `is_locked` | BOOLEAN | Locked status (both parties accepted) |
| `locked_at` | `locked_at` | TIMESTAMPTZ | When locked |
| `opposite_party_accepted` | `opposite_party_accepted` | BOOLEAN | Owner acceptance status |
| `opposite_party_accepted_at` | `opposite_party_accepted_at` | TIMESTAMPTZ | When owner accepted |
| `opposite_party_accepted_by` | `opposite_party_accepted_by` | TEXT | Who accepted (owner email) |
| `amendment_number` | `amendment_number` | TEXT | Amendment version |
| `suggested_price_increase` | `suggested_price_increase` | NUMERIC | Price adjustment |
| `price_increase_reason` | `price_increase_reason` | TEXT | Reason for price change |
| `owner_response` | `owner_response` | TEXT | accept, decline, counter_offer |
| `deleted_at` | `deleted_at` | TIMESTAMPTZ | Soft delete timestamp |

---

## Table: `project_terms`

**TypeScript Interface:** `ProjectTerms` (src/hooks/useProjectTerms.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `project_id` | `project_id` | UUID | FK to projects |
| `scope_description` | `scope_description` | TEXT | Scope of work description |
| `completion_event` | `completion_event` | TEXT | What marks completion |
| `estimated_cost` | `estimated_cost` | NUMERIC | Project cost estimate |
| `cost_certainty` | `cost_certainty` | TEXT | subject_to_minor_change, ball_park, fixed |
| `currency` | `currency` | TEXT | USD, EUR, GBP, etc. |
| `free_revisions` | `free_revisions` | INTEGER | Number of free revisions |
| `custom_terms` | `custom_terms` | TEXT | Additional terms |
| `preset_terms_id` | `preset_terms_id` | UUID | FK to terms_presets |
| `status` | `status` | TEXT | draft, pending_client, disputed, accepted, amended |
| `version` | `version` | INTEGER | Version number |
| `owner_accepted_at` | `owner_accepted_at` | TIMESTAMPTZ | When owner accepted |
| `client_accepted_at` | `client_accepted_at` | TIMESTAMPTZ | When client accepted |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | `updated_at` | TIMESTAMPTZ | Last update timestamp |

---

## Table: `terms_disputes`

**TypeScript Interface:** `TermsDispute` (src/hooks/useTermsDisputes.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `terms_id` | `terms_id` | UUID | FK to project_terms |
| `raised_by` | `raised_by` | TEXT | owner or client |
| `dispute_reason` | `dispute_reason` | TEXT | Why disputed |
| `proposed_changes` | `proposed_changes` | JSONB | Suggested changes |
| `resolved` | `resolved` | BOOLEAN | Resolution status |
| `resolved_at` | `resolved_at` | TIMESTAMPTZ | When resolved |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |

---

## Table: `scope_amendments`

**TypeScript Interface:** `ScopeAmendment` (src/hooks/useTermsDisputes.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `terms_id` | `terms_id` | UUID | FK to project_terms |
| `scope_item_id` | `scope_item_id` | UUID | FK to scope_items |
| `amendment_number` | `amendment_number` | TEXT | Amendment version (e.g., "1.1") |
| `description` | `description` | TEXT | Amendment description |
| `price_impact` | `price_impact` | NUMERIC | Price change amount |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |

---

## Table: `terms_presets`

**TypeScript Interface:** `TermsPreset` (src/hooks/useProjectTerms.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `user_id` | `user_id` | TEXT | Owner ID (Clerk) |
| `name` | `name` | TEXT | Preset name |
| `terms_content` | `terms_content` | TEXT | Preset terms text |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |

---

## Table: `comments`

**TypeScript Interface:** `Comment` (src/hooks/useComments.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `scope_item_id` | `scope_item_id` | UUID | FK to scope_items |
| `author` | `author` | TEXT | Comment author email |
| `text` | `text` | TEXT | Comment content |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `seconded_by` | `seconded_by` | TEXT[] | Array of emails who seconded |

---

## Table: `assignments`

**TypeScript Interface:** `Assignment` (src/hooks/useAssignments.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `subproject_id` | `subproject_id` | UUID | FK to projects |
| `name` | `name` | TEXT | Assignment name |
| `created_by` | `created_by` | TEXT | Creator ID |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | `updated_at` | TIMESTAMPTZ | Last update timestamp |

---

## Table: `workers`

**TypeScript Interface:** `Worker` (src/hooks/useWorkers.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `freelancer_id` | `freelancer_id` | TEXT | Owner ID (Clerk) |
| `name` | `name` | TEXT | Worker name |
| `email` | `email` | TEXT | Worker email |
| `role` | `role` | TEXT | Worker role |
| `hourly_rate` | `hourly_rate` | NUMERIC | Hourly rate |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | `updated_at` | TIMESTAMPTZ | Last update timestamp |
| `deleted_at` | `deleted_at` | TIMESTAMPTZ | Soft delete timestamp |
| `deleted_by` | `deleted_by` | TEXT | Who deleted |
| `custom_type_id` | `custom_type_id` | UUID | FK to custom_types |

---

## Table: `delegations`

**TypeScript Interface:** `Delegation` (src/hooks/useDelegations.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `scope_item_id` | `scope_item_id` | UUID | FK to scope_items |
| `worker_id` | `worker_id` | UUID | FK to workers |
| `delegated_by` | `delegated_by` | TEXT | Who delegated |
| `delegated_at` | `delegated_at` | TIMESTAMPTZ | When delegated |
| `status` | `status` | TEXT | Delegation status |
| `completed_at` | `completed_at` | TIMESTAMPTZ | When completed |
| `notes` | `notes` | TEXT | Delegation notes |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | `updated_at` | TIMESTAMPTZ | Last update timestamp |

---

## Table: `invoices`

**TypeScript Interface:** `Invoice` (src/hooks/useInvoices.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `project_id` | `project_id` | UUID | FK to projects |
| `invoice_number` | `invoice_number` | TEXT | Invoice number |
| `amount` | `amount` | NUMERIC | Invoice amount |
| `status` | `status` | TEXT | Invoice status |
| `due_date` | `due_date` | DATE | Due date |
| `paid_at` | `paid_at` | TIMESTAMPTZ | Payment timestamp |
| `notes` | `notes` | TEXT | Invoice notes |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | `updated_at` | TIMESTAMPTZ | Last update timestamp |
| `created_by` | `created_by` | TEXT | Creator ID |

---

## Table: `notifications`

**TypeScript Interface:** `Notification` (src/hooks/useNotifications.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `user_id` | `user_id` | TEXT | User ID (Clerk) |
| `project_id` | `project_id` | UUID | FK to projects |
| `type` | `type` | TEXT | Notification type |
| `message` | `message` | TEXT | Notification message |
| `read` | `read` | BOOLEAN | Read status |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `metadata` | `metadata` | JSONB | Additional data |

---

## Table: `custom_types`

**TypeScript Interface:** `CustomType` (src/hooks/useCustomTypes.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `project_id` | `project_id` | UUID | FK to projects |
| `name` | `name` | TEXT | Custom type name |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `created_by` | `created_by` | TEXT | Creator ID |

---

## Table: `project_folders`

**TypeScript Interface:** `Folder` (src/hooks/useFolders.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `name` | `name` | TEXT | Folder name |
| `freelancer_id` | `freelancer_id` | TEXT | Owner ID (Clerk) |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | `updated_at` | TIMESTAMPTZ | Last update timestamp |

---

## Table: `pipelines`

**TypeScript Interface:** `Pipeline` (src/hooks/usePipelines.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `name` | `name` | TEXT | Pipeline name |
| `description` | `description` | TEXT | Pipeline description |
| `freelancer_id` | `freelancer_id` | TEXT | Owner ID (Clerk) |
| `folder_id` | `folder_id` | UUID | FK to project_folders |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | `updated_at` | TIMESTAMPTZ | Last update timestamp |

---

## Table: `categories`

**TypeScript Interface:** `Category` (src/hooks/useCategories.tsx)

| TypeScript Property | Database Column | Type | Notes |
|---------------------|-----------------|------|-------|
| `id` | `id` | UUID | Primary key |
| `pipeline_id` | `pipeline_id` | UUID | FK to pipelines |
| `name` | `name` | TEXT | Category name |
| `assigned_worker_id` | `assigned_worker_id` | UUID | FK to workers |
| `created_at` | `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | `updated_at` | TIMESTAMPTZ | Last update timestamp |

---

## Table: `client_verification_codes`

**Used in:** ClientOTPVerification component

| Database Column | Type | Notes |
|-----------------|------|-------|
| `id` | UUID | Primary key |
| `project_id` | UUID | FK to projects |
| `client_email` | TEXT | Client email |
| `verification_code` | TEXT | 6-digit OTP |
| `expires_at` | TIMESTAMPTZ | Expiration time |
| `verified_at` | TIMESTAMPTZ | Verification time |
| `created_at` | TIMESTAMPTZ | Creation timestamp |

---

## 🎯 Key Naming Patterns

### Consistent Patterns Used:
- **IDs:** Always `snake_case` with `_id` suffix (e.g., `project_id`, `user_id`)
- **Timestamps:** Always `snake_case` with `_at` suffix (e.g., `created_at`, `deleted_at`)
- **Booleans:** Descriptive names (e.g., `is_locked`, `completed`, `resolved`)
- **Arrays:** Plural with `_by` suffix (e.g., `approved_by`, `seconded_by`)
- **Foreign Keys:** Table name + `_id` (e.g., `project_id`, `terms_id`)

### Special Cases:
- **Clerk IDs:** Stored as TEXT (e.g., `user_2abc123...`)
- **Soft Deletes:** Use `deleted_at` TIMESTAMPTZ
- **Acceptance:** Two-party system uses `accepted` + `opposite_party_accepted`
- **Disputes:** Use `raised_by` not `disputed_by`
- **Reasons:** Use `_reason` suffix (e.g., `dispute_reason`, `price_increase_reason`)

---

## ✅ Verification Checklist

Use this to verify your database matches your code:

```sql
-- Check if all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'projects', 'scope_items', 'project_terms', 'terms_disputes',
    'scope_amendments', 'terms_presets', 'comments', 'assignments',
    'workers', 'delegations', 'invoices', 'notifications',
    'custom_types', 'project_folders', 'pipelines', 'categories',
    'client_verification_codes'
);

-- Check columns for a specific table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'scope_items'
ORDER BY ordinal_position;
```

---

**Version:** 1.0.0  
**Last Updated:** January 31, 2026  
**Status:** Complete Reference ✅
