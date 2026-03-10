-- ============================================
-- Terms Versions Table
-- Tracks all versions of terms proposals during negotiation
-- ============================================

BEGIN;

-- Create terms_versions table
CREATE TABLE IF NOT EXISTS terms_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    scope_description TEXT NOT NULL,
    completion_event TEXT NOT NULL,
    estimated_cost NUMERIC NOT NULL,
    cost_certainty TEXT DEFAULT 'subject_to_minor_change',
    currency TEXT DEFAULT 'USD',
    free_revisions INTEGER DEFAULT 2,
    custom_terms TEXT,
    proposed_by TEXT NOT NULL, -- 'owner' or client email
    proposal_message TEXT NOT NULL, -- Why these changes were proposed
    owner_accepted_at TIMESTAMPTZ,
    client_accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(project_id, version)
);

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_terms_versions_project_id ON terms_versions(project_id);
CREATE INDEX IF NOT EXISTS idx_terms_versions_version ON terms_versions(project_id, version DESC);

-- Function to create initial version from existing terms
CREATE OR REPLACE FUNCTION create_initial_terms_version()
RETURNS TRIGGER AS $$
BEGIN
    -- When new terms are created, save as version 1
    INSERT INTO terms_versions (
        project_id,
        version,
        scope_description,
        completion_event,
        estimated_cost,
        cost_certainty,
        currency,
        free_revisions,
        custom_terms,
        proposed_by,
        proposal_message,
        owner_accepted_at,
        client_accepted_at,
        created_at
    ) VALUES (
        NEW.project_id,
        NEW.version,
        NEW.scope_description,
        NEW.completion_event,
        NEW.estimated_cost,
        NEW.cost_certainty,
        NEW.currency,
        NEW.free_revisions,
        NEW.custom_terms,
        'owner', -- Initial terms always proposed by owner
        'Initial terms proposal',
        NEW.owner_accepted_at,
        NEW.client_accepted_at,
        NEW.created_at
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-create version history
DROP TRIGGER IF EXISTS create_terms_version_trigger ON project_terms;
CREATE TRIGGER create_terms_version_trigger
    AFTER INSERT ON project_terms
    FOR EACH ROW
    EXECUTE FUNCTION create_initial_terms_version();

COMMIT;

-- ============================================
-- Verification
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '✅ Terms versions table created successfully';
    RAISE NOTICE '✅ Version history tracking enabled';
END $$;
